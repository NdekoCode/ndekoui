'use client';

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  defaultDropAnimationSideEffects,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type DropAnimation,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { usePrefersReducedMotion } from '@/registry/ndeko/hooks/use-prefers-reduced-motion';
import { cn } from '@/registry/ndeko/lib/utils';

import {
  cardsIn,
  carriedAcross,
  detectCollision,
  holdsSameCards,
  reordered,
  zoneAimed,
  zoneHolding,
  type Zone,
} from './moves';

const SORT_TRANSITION = {
  duration: 220,
  easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
};

const DROP_ANIMATION: DropAnimation = {
  ...SORT_TRANSITION,
  sideEffects: defaultDropAnimationSideEffects({
    styles: { active: { opacity: '0.4' } },
  }),
};

const MEASURING = { droppable: { strategy: MeasuringStrategy.Always } };

const MOUSE = { activationConstraint: { distance: 4 } };

const TOUCH = { activationConstraint: { delay: 180, tolerance: 6 } };

const KEYBOARD = { coordinateGetter: sortableKeyboardCoordinates };

const INSTRUCTIONS = {
  draggable:
    'Press Space or Enter to pick up a card, the arrow keys to move it between places and columns, Space or Enter to drop it, Escape to cancel.',
};

export const LANES =
  'flex items-start gap-3 overflow-x-auto overscroll-x-contain p-1 max-md:snap-x max-md:snap-proximity';

export const LANE = 'min-w-60 flex-1 snap-start';

const ZONE =
  'flex min-w-0 flex-col gap-2 rounded-xl p-2 transition-[background-color] duration-150';

const CARD =
  'bg-card hairline-ring ring-border relative rounded-lg shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const FACE =
  'focus-visible:ring-ring/25 cursor-grab touch-manipulation rounded-lg p-2.5 text-[13px] outline-none select-none focus-visible:ring-[3px] active:cursor-grabbing';

const LIFTED =
  'surface-raised relative cursor-grabbing rounded-lg p-2.5 text-[13px]';

const STACK =
  'bg-primary text-primary-foreground absolute -end-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-medium tabular-nums';

const EMPTY =
  'hairline-border text-muted-foreground flex min-h-16 items-center justify-center rounded-lg border-dashed px-3 text-center text-xs transition-colors duration-150';

type ZoneMood = 'calm' | 'aimed' | 'refusing';

const TINT: Record<ZoneMood, string> = {
  calm: 'bg-foreground/[0.03]',
  aimed: 'bg-primary/[0.08]',
  refusing: 'bg-destructive/[0.08]',
};

const EDGE: Record<ZoneMood, string> = {
  calm: 'border-foreground/20',
  aimed: 'border-primary/50',
  refusing: 'border-destructive/50',
};

export type Landing = {
  card: string;
  to: string;
  before: Zone[];
};

type BoardContextValue = {
  zones: Zone[];
  target: string | null;
  refused: string | null;
  labelOf: (card: string) => string;
  zoneLabelOf: (zone: string) => string;
  face: (card: string) => React.ReactNode;
  tools?: (card: string) => React.ReactNode;
};

const BoardContext = createContext<BoardContextValue | null>(null);

function useBoard() {
  const board = use(BoardContext);
  if (!board) {
    throw new Error('KanbanZone must be used inside KanbanBoard');
  }
  return board;
}

function moodOf(id: string, target: string | null, refused: string | null) {
  if (refused === id) {
    return 'refusing';
  }
  if (target === id) {
    return 'aimed';
  }
  return 'calm';
}

function unlessReduced<Motion>(motion: Motion, isReduced: boolean) {
  if (isReduced) {
    return null;
  }
  return motion;
}

type KanbanBoardProps = {
  zones: Zone[];
  onZonesChange: (zones: Zone[]) => void;
  labelOf: (card: string) => string;
  zoneLabelOf: (zone: string) => string;
  /** What a card shows. It is also drawn on the card that follows the pointer. */
  face: (card: string) => React.ReactNode;
  /** Controls of a card. They sit beside its face, so using them never starts a drag. */
  tools?: (card: string) => React.ReactNode;
  /** How many cards travel with this one. */
  stackOf?: (card: string) => number;
  accepts?: (card: string, zone: string) => boolean;
  onTarget?: (zone: string) => void;
  onRefuse?: (card: string, zone: string) => void;
  onDrop?: (landing: Landing) => void;
  children: React.ReactNode;
};

export function KanbanBoard({
  zones,
  onZonesChange,
  labelOf,
  zoneLabelOf,
  face,
  tools,
  stackOf,
  accepts,
  onTarget,
  onRefuse,
  onDrop,
  children,
}: KanbanBoardProps) {
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [refused, setRefused] = useState<string | null>(null);
  const zonesRef = useRef(zones);
  const beforeRef = useRef<Zone[] | null>(null);
  const lastOverRef = useRef<UniqueIdentifier | null>(null);
  const hasCrossedRef = useRef(false);
  const isReduced = usePrefersReducedMotion();
  const dndId = useId();
  const sensors = useSensors(
    useSensor(MouseSensor, MOUSE),
    useSensor(TouchSensor, TOUCH),
    useSensor(KeyboardSensor, KEYBOARD)
  );

  useEffect(() => {
    zonesRef.current = zones;
    const frame = requestAnimationFrame(() => {
      hasCrossedRef.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [zones]);

  const collisionDetection = useCallback<CollisionDetection>((args) => {
    const hits = detectCollision(args, zonesRef.current);
    if (hits.length > 0) {
      lastOverRef.current = hits[0].id;
      return hits;
    }
    if (hasCrossedRef.current) {
      lastOverRef.current = args.active.id;
    }
    const lastOver = lastOverRef.current;
    if (lastOver === null) {
      return [];
    }
    return [{ id: lastOver }];
  }, []);

  function changeZones(next: Zone[]) {
    zonesRef.current = next;
    onZonesChange(next);
  }

  function isWelcome(card: string, zone: string) {
    if (!accepts) {
      return true;
    }
    return accepts(card, zone);
  }

  function heldLabelOf(card: string) {
    const held = zoneHolding(zonesRef.current, card);
    if (!held) {
      return '';
    }
    return zoneLabelOf(held.id);
  }

  const announcements: Announcements = {
    onDragStart({ active }) {
      const card = String(active.id);
      return `Picked up ${labelOf(card)} in ${heldLabelOf(card)}`;
    },
    onDragOver({ active, over }) {
      const card = String(active.id);
      const label = labelOf(card);
      const aimed = over && zoneAimed(zonesRef.current, String(over.id));
      if (!aimed) {
        return `${label} is not over a column`;
      }
      const held = zoneHolding(zonesRef.current, card);
      const isAllowed = aimed.id === held?.id || isWelcome(card, aimed.id);
      const zone = zoneLabelOf(aimed.id);
      if (!isAllowed) {
        return `${zone} cannot take ${label}`;
      }
      return `${label} is over ${zone}`;
    },
    onDragEnd({ active }) {
      const card = String(active.id);
      return `${labelOf(card)} dropped in ${heldLabelOf(card)}`;
    },
    onDragCancel({ active }) {
      return `${labelOf(String(active.id))} went back to its place`;
    },
  };

  function start({ active }: DragStartEvent) {
    const card = String(active.id);
    const held = zoneHolding(zonesRef.current, card);
    beforeRef.current = zonesRef.current;
    setActiveCard(card);
    setTarget(held?.id ?? null);
  }

  function hover({ active, over }: DragOverEvent) {
    if (!over) {
      return;
    }
    const current = zonesRef.current;
    const card = String(active.id);
    const held = zoneHolding(current, card);
    const aimed = zoneAimed(current, String(over.id));
    if (!aimed) {
      return;
    }
    const isAtHome = aimed.id === held?.id;
    const isAllowed = isAtHome || isWelcome(card, aimed.id);
    if (!isAllowed) {
      setTarget(null);
      setRefused(aimed.id);
      return;
    }
    setRefused(null);
    setTarget(aimed.id);
    if (isAtHome) {
      return;
    }
    hasCrossedRef.current = true;
    changeZones(carriedAcross(current, active, over));
    onTarget?.(aimed.id);
  }

  function rest() {
    setActiveCard(null);
    setTarget(null);
    setRefused(null);
    const before = beforeRef.current;
    beforeRef.current = null;
    return before;
  }

  function finish({ active, over }: DragEndEvent) {
    const before = rest();
    if (!before) {
      return;
    }
    const card = String(active.id);
    let next = zonesRef.current;
    let aimed: Zone | undefined;
    if (over) {
      next = reordered(next, card, String(over.id));
      aimed = zoneAimed(next, String(over.id));
    }
    const held = zoneHolding(next, card);
    changeZones(next);
    if (aimed && aimed.id !== held?.id) {
      onRefuse?.(card, aimed.id);
    }
    if (holdsSameCards(next, before)) {
      return;
    }
    onDrop?.({ card, to: held?.id ?? '', before });
  }

  function cancel() {
    const before = rest();
    if (before) {
      changeZones(before);
    }
  }

  let stack = 1;
  if (activeCard !== null && stackOf) {
    stack = stackOf(activeCard);
  }

  return (
    <BoardContext
      value={{ zones, target, refused, labelOf, zoneLabelOf, face, tools }}
    >
      <div data-slot='kanban' className='min-w-0'>
        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={collisionDetection}
          measuring={MEASURING}
          accessibility={{
            announcements,
            screenReaderInstructions: INSTRUCTIONS,
          }}
          onDragStart={start}
          onDragOver={hover}
          onDragEnd={finish}
          onDragCancel={cancel}
        >
          {children}
          <DragOverlay dropAnimation={unlessReduced(DROP_ANIMATION, isReduced)}>
            {activeCard !== null && (
              <div className={LIFTED}>
                {face(activeCard)}
                {stack > 1 && <span className={STACK}>{stack}</span>}
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>
    </BoardContext>
  );
}

function KanbanCard({ id }: { id: string }) {
  const { labelOf, face, tools } = useBoard();
  const isReduced = usePrefersReducedMotion();
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    transition: unlessReduced(SORT_TRANSITION, isReduced),
  });
  const style = { transform: CSS.Translate.toString(transform), transition };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(CARD, isDragging && 'opacity-40')}
    >
      <div
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={labelOf(id)}
        className={FACE}
      >
        {face(id)}
      </div>
      {tools?.(id)}
    </li>
  );
}

type KanbanZoneProps = {
  id: string;
  /** The line shown when the zone has no card. */
  empty: string;
  /** The cards to show when a filter hides some. Every card of the zone by default. */
  cards?: string[];
  isFolded?: boolean;
  className?: string;
  header?: React.ReactNode;
  children?: React.ReactNode;
};

export function KanbanZone({
  id,
  empty,
  cards,
  isFolded = false,
  className,
  header,
  children,
}: KanbanZoneProps) {
  const { zones, target, refused, zoneLabelOf } = useBoard();
  const { setNodeRef } = useDroppable({ id });
  const mood = moodOf(id, target, refused);
  const shown = cards ?? cardsIn(zones, id);

  return (
    <section
      ref={setNodeRef}
      aria-label={zoneLabelOf(id)}
      className={cn(ZONE, TINT[mood], className)}
    >
      {header}
      {!isFolded && (
        <>
          <SortableContext items={shown} strategy={verticalListSortingStrategy}>
            <ul className='flex flex-col gap-2 empty:hidden'>
              {shown.map((card) => (
                <KanbanCard key={card} id={card} />
              ))}
            </ul>
          </SortableContext>
          {shown.length === 0 && (
            <p className={cn(EMPTY, EDGE[mood])}>{empty}</p>
          )}
          {children}
        </>
      )}
    </section>
  );
}

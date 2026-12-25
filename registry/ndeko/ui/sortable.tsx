'use client';

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  defaultDropAnimationSideEffects,
  useSensor,
  useSensors,
  type Active,
  type Announcements,
  type DragEndEvent,
  type DropAnimation,
  type Over,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, type Transition } from 'motion/react';
import { useId, useState } from 'react';

import { usePrefersReducedMotion } from '@/registry/ndeko/hooks/use-prefers-reduced-motion';
import { GripVerticalIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

type SortableLayout = 'list' | 'grid';

const SETTLE: Transition = { type: 'spring', bounce: 0, duration: 0.3 };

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

const MOUSE = { activationConstraint: { distance: 4 } };

const TOUCH = { activationConstraint: { delay: 180, tolerance: 6 } };

const KEYBOARD = { coordinateGetter: sortableKeyboardCoordinates };

const INSTRUCTIONS = {
  draggable:
    'Press Space or Enter to pick up an item, the arrow keys to move it, Space or Enter to drop it, Escape to cancel.',
};

const LAYOUT_CLASS: Record<SortableLayout, string> = {
  list: 'flex flex-col gap-2',
  grid: 'grid gap-3',
};

const ITEM =
  'bg-card hairline-ring ring-border relative rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const GRAB =
  'focus-visible:ring-ring/25 cursor-grab touch-manipulation outline-none select-none focus-visible:ring-[3px] active:cursor-grabbing';

const HANDLE =
  'text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus-visible:ring-ring/25 flex size-7 shrink-0 cursor-grab touch-manipulation items-center justify-center rounded-md transition-colors duration-150 outline-none select-none focus-visible:ring-[3px] active:cursor-grabbing';

const LIFTED = 'surface-raised cursor-grabbing rounded-xl';

const MARKER =
  'bg-primary pointer-events-none absolute inset-y-1 w-0.5 rounded-full';

function unlessReduced<Motion>(motion: Motion, isReduced: boolean) {
  if (isReduced) {
    return null;
  }
  return motion;
}

function markerSideOf(activeIndex: number, ownIndex: number) {
  if (activeIndex < ownIndex) {
    return '-right-2';
  }
  return '-left-2';
}

type SortableRowProps = {
  id: string;
  label: string;
  layout: SortableLayout;
  hasHandle: boolean;
  /** Changes when the order does: a grid's items then slide to their new place. */
  order: string;
  className?: string;
  children: React.ReactNode;
};

function SortableRow({
  id,
  label,
  layout,
  hasHandle,
  order,
  className,
  children,
}: SortableRowProps) {
  const isReduced = usePrefersReducedMotion();
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
    index,
    activeIndex,
  } = useSortable({
    id,
    transition: unlessReduced(SORT_TRANSITION, isReduced),
  });
  const isGrid = layout === 'grid';
  const isTarget = isOver && !isDragging;
  const isMarked = isGrid && isTarget;
  const slides = isGrid && !isReduced;
  const shift = { transform: CSS.Translate.toString(transform), transition };
  let style: React.CSSProperties | undefined;
  if (!isGrid) {
    style = shift;
  }
  const slide = {
    layout: slides && ('position' as const),
    layoutDependency: order,
    transition: SETTLE,
  };
  const marker = isMarked && (
    <span
      aria-hidden='true'
      className={cn(MARKER, markerSideOf(activeIndex, index))}
    />
  );

  if (hasHandle) {
    return (
      <motion.li
        ref={setNodeRef}
        {...slide}
        style={style}
        className={cn(
          ITEM,
          'flex items-center gap-1 p-1.5',
          className,
          isDragging && 'opacity-40'
        )}
      >
        <span
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Move ${label}`}
          className={HANDLE}
        >
          <GripVerticalIcon className='size-4' />
        </span>
        <div className='min-w-0 flex-1'>{children}</div>
        {marker}
      </motion.li>
    );
  }

  return (
    <motion.li {...slide} className='relative min-w-0'>
      <div
        ref={setNodeRef}
        {...attributes}
        {...listeners}
        aria-label={label}
        style={style}
        className={cn(ITEM, GRAB, className, isDragging && 'opacity-40')}
      >
        {children}
      </div>
      {marker}
    </motion.li>
  );
}

type SortableProps<Item> = {
  items: readonly Item[];
  onReorder: (items: Item[]) => void;
  getKey: (item: Item) => string;
  getLabel: (item: Item) => string;
  renderItem: (item: Item) => React.ReactNode;
  layout?: SortableLayout;
  /** Drags by a grip at the start of each item instead of the whole item. */
  hasHandle?: boolean;
  'aria-label': string;
  className?: string;
  itemClassName?: string;
};

function Sortable<Item>({
  items,
  onReorder,
  getKey,
  getLabel,
  renderItem,
  layout = 'list',
  hasHandle = false,
  'aria-label': ariaLabel,
  className,
  itemClassName,
}: SortableProps<Item>) {
  const dndId = useId();
  const isReduced = usePrefersReducedMotion();
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, MOUSE),
    useSensor(TouchSensor, TOUCH),
    useSensor(KeyboardSensor, KEYBOARD)
  );
  const keys = items.map(getKey);
  const order = keys.join(' ');
  const activeItem = items.find((item) => getKey(item) === activeId);

  function labelOf(id: UniqueIdentifier) {
    const item = items.find((candidate) => getKey(candidate) === id);
    if (item === undefined) {
      return '';
    }
    return getLabel(item);
  }

  function spokenPlace({
    active,
    over,
  }: {
    active: Active;
    over: Over | null;
  }) {
    const label = labelOf(active.id);
    if (!over) {
      return `${label} is not over a place`;
    }
    const place = keys.indexOf(String(over.id)) + 1;
    return `${label} is at place ${place} of ${keys.length}`;
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${labelOf(active.id)}`,
    onDragOver: spokenPlace,
    onDragEnd: spokenPlace,
    onDragCancel: ({ active }) =>
      `${labelOf(active.id)} went back to its place`,
  };

  function finish({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over) {
      return;
    }
    const from = keys.indexOf(String(active.id));
    const to = keys.indexOf(String(over.id));
    const isKnown = from >= 0 && to >= 0;
    if (!isKnown || from === to) {
      return;
    }
    onReorder(arrayMove([...items], from, to));
  }

  return (
    <div data-slot='sortable'>
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        accessibility={{
          announcements,
          screenReaderInstructions: INSTRUCTIONS,
        }}
        onDragStart={({ active }) => setActiveId(active.id)}
        onDragEnd={finish}
        onDragCancel={() => setActiveId(null)}
      >
        <SortableContext items={keys} strategy={verticalListSortingStrategy}>
          <ul
            aria-label={ariaLabel}
            className={cn(LAYOUT_CLASS[layout], className)}
          >
            {items.map((item) => (
              <SortableRow
                key={getKey(item)}
                id={getKey(item)}
                label={getLabel(item)}
                layout={layout}
                hasHandle={hasHandle}
                order={order}
                className={itemClassName}
              >
                {renderItem(item)}
              </SortableRow>
            ))}
          </ul>
        </SortableContext>
        <DragOverlay dropAnimation={unlessReduced(DROP_ANIMATION, isReduced)}>
          {activeItem !== undefined && (
            <div className={LIFTED}>
              {hasHandle && (
                <div className='flex items-center gap-1 p-1.5'>
                  <span className='text-foreground flex size-7 shrink-0 items-center justify-center'>
                    <GripVerticalIcon className='size-4' />
                  </span>
                  <div className='min-w-0 flex-1'>{renderItem(activeItem)}</div>
                </div>
              )}
              {!hasHandle && renderItem(activeItem)}
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

export { Sortable, type SortableLayout, type SortableProps };

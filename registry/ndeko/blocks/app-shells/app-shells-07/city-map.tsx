'use client';

import { cn } from '@/registry/ndeko/lib/utils';

import { PARKS, RIVER, STREETS, type Dock } from './data';
import {
  cameraTransformOf,
  drag,
  grab,
  KEY_MOVES,
  release,
  selectDock,
  shownDocksOf,
  type CityProps,
} from './model';

const MAP =
  'bg-foreground/[0.03] focus-visible:ring-ring/25 absolute inset-0 touch-none overflow-hidden outline-none focus-visible:ring-[3px] focus-visible:ring-inset';

const WORLD =
  'transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

function handOf(isDragging: boolean) {
  if (isDragging) {
    return 'cursor-grabbing';
  }
  return 'cursor-grab';
}

function markLookOf(dock: Dock) {
  if (dock.bikes === 0) {
    return 'text-muted-foreground cursor-pointer';
  }
  return 'text-primary cursor-pointer';
}

function pointOf(event: React.PointerEvent) {
  return { x: event.clientX, y: event.clientY };
}

type DockMarkProps = {
  dock: Dock;
  isSelected: boolean;
  onSelect: () => void;
};

function DockMark({ dock, isSelected, onSelect }: DockMarkProps) {
  const transform = `translate(${dock.x}px,${dock.y}px)`;

  return (
    <g
      style={{ transform }}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={onSelect}
      className={markLookOf(dock)}
    >
      {isSelected && <circle r='5.6' className='fill-current opacity-20' />}
      <circle r='3.4' strokeWidth='1' className='fill-card stroke-current' />
      <text
        textAnchor='middle'
        dominantBaseline='central'
        fontSize='3.4'
        className='fill-foreground font-semibold tabular-nums'
      >
        {dock.bikes}
      </text>
    </g>
  );
}

export function CityMap({ city, setCity }: CityProps) {
  const isDragging = city.grip !== null;
  const transform = cameraTransformOf(city.camera);

  function startDrag(event: React.PointerEvent) {
    const grip = pointOf(event);
    setCity((now) => grab(now, grip));
  }

  function followDrag(event: React.PointerEvent) {
    if (!isDragging) {
      return;
    }
    const to = pointOf(event);
    setCity((now) => drag(now, to));
  }

  function endDrag() {
    setCity(release);
  }

  function pressKey(event: React.KeyboardEvent) {
    const isBrowserZoom = event.ctrlKey || event.metaKey;
    if (isBrowserZoom) {
      return;
    }
    const move = KEY_MOVES[event.key];
    if (!move) {
      return;
    }
    event.preventDefault();
    setCity(move);
  }

  return (
    <div
      tabIndex={0}
      role='application'
      aria-label='City map. Arrow keys move it, plus and minus zoom, zero shows everything.'
      onPointerDown={startDrag}
      onPointerMove={followDrag}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
      onKeyDown={pressKey}
      className={cn(MAP, handOf(isDragging))}
    >
      <svg
        viewBox='0 0 160 100'
        preserveAspectRatio='xMidYMid slice'
        aria-hidden='true'
        className='size-full select-none'
      >
        <g
          style={{ transform }}
          className={cn(WORLD, isDragging && 'transition-none')}
        >
          {PARKS.map((park) => (
            <rect
              key={`${park.x}-${park.y}`}
              {...park}
              rx='3'
              className='fill-success/15'
            />
          ))}
          <path
            d={RIVER}
            fill='none'
            strokeWidth='7'
            className='stroke-info/20'
          />
          <path
            d={STREETS}
            fill='none'
            strokeWidth='1.6'
            className='stroke-foreground/[0.08]'
          />
          {shownDocksOf(city).map((dock) => (
            <DockMark
              key={dock.id}
              dock={dock}
              isSelected={city.selected === dock.id}
              onSelect={() => setCity((now) => selectDock(now, dock.id))}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

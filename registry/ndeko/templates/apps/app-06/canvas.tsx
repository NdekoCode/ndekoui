import { useEffect, useRef } from 'react';

import { PAGE_HEIGHT, PAGE_WIDTH } from './data';
import { capturePointer, isMainPress, placeOf } from './dom';
import {
  cancelDrag,
  cornerPlaceOf,
  CORNERS,
  dragTo,
  fit,
  isSelected,
  nudge,
  onlySelectedOf,
  placeInCentre,
  pressCorner,
  pressPage,
  pressShape,
  release,
  stepBack,
  type Corner,
  type Shape,
  type Studio,
} from './model';
import { ShapeView } from './shape-view';
import type { Store } from './store';

const HANDLE_PX = 9;

const REACH_PX = 13;

const LINE: React.CSSProperties = {
  stroke: 'var(--primary)',
  strokeWidth: 1.5,
  fill: 'none',
  vectorEffect: 'non-scaling-stroke',
};

const HANDLE: React.CSSProperties = { ...LINE, fill: 'var(--card)' };

const REACH: React.CSSProperties = { fill: 'transparent' };

const GUIDE: React.CSSProperties = {
  stroke: 'var(--series-5)',
  strokeWidth: 1,
  vectorEffect: 'non-scaling-stroke',
};

type Move = (studio: Studio, step: number) => Studio;

const MOVES: Record<string, Move | undefined> = {
  ArrowLeft: (studio, step) => nudge(studio, -step, 0),
  ArrowRight: (studio, step) => nudge(studio, step, 0),
  ArrowUp: (studio, step) => nudge(studio, 0, -step),
  ArrowDown: (studio, step) => nudge(studio, 0, step),
  Escape: stepBack,
};

function stepOf(event: React.KeyboardEvent) {
  if (event.shiftKey) {
    return 10;
  }
  return 1;
}

function pageCursorOf(isDrawing: boolean) {
  if (isDrawing) {
    return 'bg-card touch-none cursor-crosshair shadow-[0_1px_3px_rgb(0_0_0/0.12)]';
  }
  return 'bg-card touch-none shadow-[0_1px_3px_rgb(0_0_0/0.12)]';
}

function shapeLookOf(isDrawing: boolean, isLocked: boolean) {
  if (isDrawing || isLocked) {
    return 'pointer-events-none';
  }
  return 'cursor-move';
}

function cornerCursorOf({ isLeft, isTop }: Corner) {
  if (isLeft === isTop) {
    return 'cursor-nwse-resize';
  }
  return 'cursor-nesw-resize';
}

type ShapeItemProps = {
  store: Store;
  shape: Shape;
  isDrawing: boolean;
};

function ShapeItem({ store, shape, isDrawing }: ShapeItemProps) {
  function press(event: React.PointerEvent<SVGGElement>) {
    if (!isMainPress(event)) {
      return;
    }
    event.stopPropagation();
    const adds = event.shiftKey;
    const from = placeOf(event);
    store.act((studio) => pressShape(studio, shape.id, adds, from));
    capturePointer(event);
  }

  return (
    <g className={shapeLookOf(isDrawing, shape.isLocked)} onPointerDown={press}>
      <ShapeView shape={shape} />
    </g>
  );
}

function Outline({ shape }: { shape: Shape }) {
  return (
    <rect
      x={shape.x}
      y={shape.y}
      width={shape.width}
      height={shape.height}
      className='pointer-events-none'
      style={LINE}
    />
  );
}

type HandleProps = {
  store: Store;
  shape: Shape;
  corner: Corner;
};

function Handle({ store, shape, corner }: HandleProps) {
  const { zoom } = store.studio;
  const place = cornerPlaceOf(corner, shape);
  const size = HANDLE_PX / zoom;

  function press(event: React.PointerEvent<SVGGElement>) {
    if (!isMainPress(event)) {
      return;
    }
    event.stopPropagation();
    const from = placeOf(event);
    store.act((studio) => pressCorner(studio, shape.id, corner, from));
    capturePointer(event);
  }

  return (
    <g className={cornerCursorOf(corner)} onPointerDown={press}>
      <circle cx={place.x} cy={place.y} r={REACH_PX / zoom} style={REACH} />
      <rect
        x={place.x - size / 2}
        y={place.y - size / 2}
        width={size}
        height={size}
        rx={2 / zoom}
        style={HANDLE}
      />
    </g>
  );
}

function GuideLines({ store }: { store: Store }) {
  const { x, y } = store.studio.guides;

  return (
    <>
      {x !== undefined && (
        <line x1={x} x2={x} y1={0} y2={PAGE_HEIGHT} style={GUIDE} />
      )}
      {y !== undefined && (
        <line x1={0} x2={PAGE_WIDTH} y1={y} y2={y} style={GUIDE} />
      )}
    </>
  );
}

function resizedOf(studio: Studio) {
  const shape = onlySelectedOf(studio);
  if (!shape) {
    return undefined;
  }
  const isFixed = shape.isLocked || shape.isHidden;
  if (isFixed) {
    return undefined;
  }
  return shape;
}

export function Canvas({ store }: { store: Store }) {
  const { studio, act } = store;
  const { zoom, isFitted } = studio;
  const canvasRef = useRef<HTMLDivElement>(null);
  const isDrawing = studio.tool !== 'select';
  const shown = studio.shapes.filter((shape) => !shape.isHidden);
  const chosen = shown.filter((shape) => isSelected(studio, shape.id));
  const resized = resizedOf(studio);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isFitted) {
      return;
    }
    const observer = new ResizeObserver(() => {
      const { offsetWidth, offsetHeight } = canvas;
      act((studio) => fit(studio, offsetWidth, offsetHeight));
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [isFitted, act]);

  function press(event: React.PointerEvent<SVGSVGElement>) {
    if (!isMainPress(event)) {
      return;
    }
    const page = event.currentTarget.getBoundingClientRect();
    const from = placeOf(event);
    const place = {
      x: (from.x - page.left) / zoom,
      y: (from.y - page.top) / zoom,
    };
    act((studio) => pressPage(studio, place, from));
    capturePointer(event);
  }

  function movePointer(event: React.PointerEvent) {
    const to = placeOf(event);
    act((studio) => dragTo(studio, to));
  }

  function pressKey(event: React.KeyboardEvent) {
    const isPlacing = event.key === 'Enter' && isDrawing;
    if (isPlacing) {
      event.preventDefault();
      act(placeInCentre);
      return;
    }
    const move = MOVES[event.key];
    if (move) {
      const step = stepOf(event);
      event.preventDefault();
      act((studio) => move(studio, step));
    }
  }

  return (
    <div
      ref={canvasRef}
      role='group'
      aria-label='Canvas. Pick a shape, then press Enter to place it. Arrow keys move the selection.'
      tabIndex={0}
      data-studio-canvas='true'
      className='focus-visible:ring-ring/40 min-h-0 flex-1 overflow-auto outline-none focus-visible:ring-[3px] focus-visible:ring-inset'
      onKeyDown={pressKey}
    >
      <div className='grid min-h-full w-max min-w-full place-items-center p-6 pb-20'>
        <svg
          data-studio-page='true'
          viewBox={`0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}`}
          className={pageCursorOf(isDrawing)}
          style={{ width: PAGE_WIDTH * zoom, height: PAGE_HEIGHT * zoom }}
          onPointerDown={press}
          onPointerMove={movePointer}
          onPointerUp={() => act(release)}
          onPointerCancel={() => act(cancelDrag)}
        >
          {shown.map((shape) => (
            <ShapeItem
              key={shape.id}
              store={store}
              shape={shape}
              isDrawing={isDrawing}
            />
          ))}
          <GuideLines store={store} />
          {chosen.map((shape) => (
            <Outline key={shape.id} shape={shape} />
          ))}
          {resized &&
            CORNERS.map((corner) => (
              <Handle
                key={corner.name}
                store={store}
                shape={resized}
                corner={corner}
              />
            ))}
        </svg>
      </div>
    </div>
  );
}

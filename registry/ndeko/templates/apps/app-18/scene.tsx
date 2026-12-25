import {
  awlOf,
  boardOf,
  hasHole,
  HOLES,
  pagesOf,
  pageTurnOf,
  progressOf,
  threadOf,
} from './drawing';
import type { SceneKind } from './model';

const TABLE: React.CSSProperties = {
  background: 'color-mix(in oklab, var(--series-2) 28%, black)',
};

const PRINTED_LINES = [58, 72, 86, 100, 114];

const PAGE_EDGES = [94, 101, 108, 115, 122, 129, 136, 143];

type DrawingProps = {
  progress: number;
};

function Fold({ progress }: DrawingProps) {
  return (
    <>
      <rect x='70' y='40' width='90' height='100' className='fill-white' />
      {PRINTED_LINES.map((y) => (
        <rect
          key={y}
          x='80'
          y={y}
          width='64'
          height='2'
          className='fill-black/15'
        />
      ))}
      <g style={pageTurnOf(progress)}>
        <rect
          x='160'
          y='40'
          width='90'
          height='100'
          className='fill-neutral-200'
        />
      </g>
      <line
        x1='160'
        y1='40'
        x2='160'
        y2='140'
        strokeWidth='1'
        className='stroke-black/30'
      />
    </>
  );
}

function Pierce({ progress }: DrawingProps) {
  const pierced = HOLES.filter((_, index) => hasHole(progress, index));

  return (
    <>
      <path
        d='M60 118 160 104 260 118 260 132 160 118 60 132Z'
        className='fill-white'
      />
      <path
        d='M60 132 160 118 260 132'
        strokeWidth='1'
        className='fill-none stroke-black/30'
      />
      {pierced.map((hole) => (
        <circle key={hole} cx={hole} cy='116' r='3' className='fill-black' />
      ))}
      <g style={awlOf(progress)}>
        <rect
          x='-6'
          y='18'
          width='12'
          height='34'
          rx='5'
          fill='var(--series-3)'
        />
        <path d='M-2 52 2 52 0 82Z' className='fill-neutral-300' />
      </g>
    </>
  );
}

function Stitch({ progress }: DrawingProps) {
  return (
    <>
      <rect
        x='60'
        y='50'
        width='200'
        height='80'
        rx='2'
        className='fill-white'
      />
      {HOLES.map((hole) => (
        <circle key={hole} cx={hole} cy='90' r='3.5' className='fill-black' />
      ))}
      <path
        d='M160 90C140 70 120 70 100 90 130 116 190 116 220 90 200 70 180 70 160 90L172 60 148 62 160 90'
        pathLength='1'
        strokeWidth='3'
        strokeLinecap='round'
        strokeLinejoin='round'
        stroke='var(--series-1)'
        className='fill-none'
        style={threadOf(progress)}
      />
    </>
  );
}

function Press({ progress }: DrawingProps) {
  return (
    <>
      <rect
        x='70'
        y='150'
        width='180'
        height='10'
        rx='2'
        fill='var(--series-3)'
      />
      <g style={pagesOf(progress)}>
        {PAGE_EDGES.map((y) => (
          <rect
            key={y}
            x='90'
            y={y}
            width='140'
            height='6'
            className='fill-white'
          />
        ))}
      </g>
      <g style={boardOf(progress)}>
        <rect
          x='70'
          y='38'
          width='180'
          height='10'
          rx='2'
          fill='var(--series-3)'
        />
        <rect
          x='130'
          y='12'
          width='60'
          height='26'
          rx='4'
          className='fill-neutral-400'
        />
      </g>
    </>
  );
}

const DRAWINGS = {
  fold: Fold,
  pierce: Pierce,
  stitch: Stitch,
  press: Press,
};

type SceneProps = {
  kind: SceneKind;
  position: number;
  duration: number;
};

export function Scene({ kind, position, duration }: SceneProps) {
  const Drawing = DRAWINGS[kind];
  const progress = progressOf(position, duration);

  return (
    <svg
      viewBox='0 0 320 180'
      aria-hidden='true'
      className='size-full'
      style={TABLE}
    >
      <Drawing progress={progress} />
    </svg>
  );
}

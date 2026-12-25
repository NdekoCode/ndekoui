import { cn } from '@/registry/ndeko/lib/utils';

const FRAME =
  'hairline-ring ring-foreground/10 block aspect-square shrink-0 overflow-hidden rounded-md';

type Cover = 'horizon' | 'dunes' | 'rings' | 'harbour' | 'columns' | 'orchard';

type Layer = {
  d: string;
  fill: string;
};

const LAYERS: Record<Cover, readonly Layer[]> = {
  horizon: [
    {
      d: 'M0 0H100V100H0Z',
      fill: 'color-mix(in oklab,var(--series-1) 30%,white)',
    },
    { d: 'M28 58A22 22 0 0 1 72 58Z', fill: 'var(--series-4)' },
    { d: 'M0 58H100V100H0Z', fill: 'var(--series-1)' },
    {
      d: 'M30 66H70V69H30ZM36 75H64V78H36ZM43 84H57V87H43Z',
      fill: 'color-mix(in oklab,var(--series-4) 70%,white)',
    },
  ],
  dunes: [
    {
      d: 'M0 0H100V100H0Z',
      fill: 'color-mix(in oklab,var(--series-4) 35%,white)',
    },
    {
      d: 'M0 52Q26 30 54 50T100 44V100H0Z',
      fill: 'color-mix(in oklab,var(--series-4) 75%,white)',
    },
    { d: 'M0 70Q34 48 62 68T100 62V100H0Z', fill: 'var(--series-4)' },
    {
      d: 'M0 88Q30 70 60 84T100 82V100H0Z',
      fill: 'color-mix(in oklab,var(--series-4) 70%,black)',
    },
  ],
  rings: [
    {
      d: 'M0 0H100V100H0Z',
      fill: 'color-mix(in oklab,var(--series-3) 70%,black)',
    },
    {
      d: 'M64 38m-46 0a46 46 0 1 0 92 0a46 46 0 1 0 -92 0Z',
      fill: 'var(--series-3)',
    },
    {
      d: 'M64 38m-30 0a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z',
      fill: 'color-mix(in oklab,var(--series-3) 65%,white)',
    },
    {
      d: 'M64 38m-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z',
      fill: 'color-mix(in oklab,var(--series-3) 25%,white)',
    },
  ],
  harbour: [
    {
      d: 'M0 0H100V100H0Z',
      fill: 'color-mix(in oklab,var(--series-2) 30%,white)',
    },
    {
      d: 'M48 18V62H22ZM54 28L78 62H54Z',
      fill: 'color-mix(in oklab,var(--series-2) 12%,white)',
    },
    { d: 'M18 66H82L72 80H28Z', fill: 'var(--series-5)' },
    {
      d: 'M0 78Q12 72 25 78T50 78T75 78T100 78V100H0Z',
      fill: 'var(--series-2)',
    },
  ],
  columns: [
    {
      d: 'M0 0H100V100H0Z',
      fill: 'color-mix(in oklab,var(--series-5) 25%,white)',
    },
    { d: 'M10 40H26V100H10ZM74 24H90V100H74Z', fill: 'var(--series-5)' },
    {
      d: 'M32 58H48V100H32Z',
      fill: 'color-mix(in oklab,var(--series-5) 70%,black)',
    },
    {
      d: 'M53 12H69V100H53Z',
      fill: 'color-mix(in oklab,var(--series-5) 60%,white)',
    },
  ],
  orchard: [
    {
      d: 'M0 0H100V100H0Z',
      fill: 'color-mix(in oklab,var(--series-2) 70%,black)',
    },
    { d: 'M50 100V50A50 50 0 0 1 100 100Z', fill: 'var(--series-2)' },
    {
      d: 'M50 50A50 50 0 0 1 0 0H50Z',
      fill: 'color-mix(in oklab,var(--series-2) 60%,white)',
    },
    {
      d: 'M75 25m-15 0a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z',
      fill: 'var(--series-4)',
    },
  ],
};

type CoverArtProps = {
  cover: Cover;
  className?: string;
};

function CoverArt({ cover, className }: CoverArtProps) {
  return (
    <span
      aria-hidden='true'
      data-slot='cover-art'
      data-seed={cover}
      className={cn(FRAME, className)}
    >
      <svg className='size-full' viewBox='0 0 100 100'>
        {LAYERS[cover].map((layer) => (
          <path key={layer.d} d={layer.d} style={{ fill: layer.fill }} />
        ))}
      </svg>
    </span>
  );
}

export { CoverArt, type Cover };

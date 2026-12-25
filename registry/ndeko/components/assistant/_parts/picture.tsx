import { cn } from '@/registry/ndeko/lib/utils';

const PICTURE = 'block aspect-[4/3] w-full rounded-[inherit]';

const SERIES = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
  'var(--series-4)',
  'var(--series-5)',
];

function drawn(seed: number, salt: number, below: number) {
  let value = Math.imul(seed, 2654435761);
  value ^= Math.imul(salt, 2246822519);
  value ^= value >>> 15;
  value = Math.imul(value, 3266489917);
  value ^= value >>> 13;
  const positive = value >>> 0;
  return positive % below;
}

function tintOf(color: string, percent: number) {
  return `color-mix(in oklab, ${color} ${percent}%, var(--card))`;
}

function hillPathOf(seed: number, salt: number, base: number) {
  const left = base + drawn(seed, salt, 16);
  const first = base - drawn(seed, salt + 1, 34);
  const second = base + drawn(seed, salt + 2, 18);
  const right = base - drawn(seed, salt + 3, 14);
  return `M0 ${left} C 40 ${first}, 90 ${second}, 160 ${right} V 120 H 0 Z`;
}

function sceneOf(seed: number) {
  const first = drawn(seed, 1, 5);
  const gap = 1 + drawn(seed, 2, 4);
  const second = (first + gap) % SERIES.length;
  const land = SERIES[first];
  const light = SERIES[second];
  return {
    sky: tintOf(light, 18),
    sun: tintOf(light, 70),
    sunX: 24 + drawn(seed, 3, 112),
    sunY: 20 + drawn(seed, 4, 34),
    sunRadius: 8 + drawn(seed, 5, 14),
    hills: [
      { path: hillPathOf(seed, 10, 72), fill: tintOf(land, 32) },
      { path: hillPathOf(seed, 20, 90), fill: tintOf(land, 55) },
      { path: hillPathOf(seed, 30, 106), fill: tintOf(land, 80) },
    ],
  };
}

type PictureProps = {
  seed: number;
  label: string;
  className?: string;
};

export function Picture({ seed, label, className }: PictureProps) {
  const scene = sceneOf(seed);

  return (
    <svg
      role='img'
      aria-label={label}
      viewBox='0 0 160 120'
      preserveAspectRatio='xMidYMid slice'
      className={cn(PICTURE, className)}
      style={{ backgroundColor: scene.sky }}
    >
      <circle
        cx={scene.sunX}
        cy={scene.sunY}
        r={scene.sunRadius}
        style={{ fill: scene.sun }}
      />
      {scene.hills.map((hill, index) => (
        <path key={index} d={hill.path} style={{ fill: hill.fill }} />
      ))}
    </svg>
  );
}

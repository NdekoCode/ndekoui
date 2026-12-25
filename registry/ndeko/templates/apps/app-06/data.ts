import type { Kind, Shape } from './model';

export const PAGE_WIDTH = 640;

export const PAGE_HEIGHT = 440;

export const PAINTS = [
  { name: 'Ink', value: 'var(--foreground)' },
  { name: 'Paper', value: 'var(--card)' },
  {
    name: 'Mist',
    value: 'color-mix(in oklab, var(--foreground) 12%, var(--card))',
  },
  { name: 'Series one', value: 'var(--series-1)' },
  { name: 'Series two', value: 'var(--series-2)' },
  { name: 'Series three', value: 'var(--series-3)' },
  { name: 'Series four', value: 'var(--series-4)' },
  { name: 'Series five', value: 'var(--series-5)' },
] as const;

type Frame = readonly [x: number, y: number, width: number, height: number];

function shape(
  id: number,
  kind: Kind,
  name: string,
  frame: Frame,
  paint: number
): Shape {
  const [x, y, width, height] = frame;
  return {
    id,
    kind,
    name,
    x,
    y,
    width,
    height,
    paint,
    opacity: 100,
    radius: 0,
    text: '',
    isHidden: false,
    isLocked: false,
  };
}

export const FIRST_SHAPES: readonly Shape[] = [
  {
    ...shape(1, 'rectangle', 'Backdrop', [0, 0, 640, 440], 2),
    isLocked: true,
  },
  shape(2, 'ellipse', 'Sun', [388, 56, 176, 176], 4),
  shape(3, 'triangle', 'Far hill', [236, 176, 380, 200], 5),
  shape(4, 'triangle', 'Near hill', [72, 220, 340, 156], 3),
  {
    ...shape(5, 'rectangle', 'Caption card', [40, 324, 360, 84], 1),
    radius: 12,
  },
  {
    ...shape(6, 'text', 'Headline', [40, 48, 280, 52], 0),
    text: 'Valley walk',
  },
  {
    ...shape(7, 'text', 'Caption', [60, 354, 320, 20], 0),
    text: 'Saturday, 9 am, from the old mill',
  },
];

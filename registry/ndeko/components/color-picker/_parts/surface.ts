import { Color } from '@/registry/ndeko/ui/color-picker';

export const CARD =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export const ENTER =
  'transition-[opacity,scale] duration-200 ease-(--ease-out-strong) starting:scale-95 starting:opacity-0 motion-reduce:transition-opacity motion-reduce:starting:scale-100';

export const CHIP = 'hairline-ring ring-foreground/15 shrink-0 rounded-md';

export function fillStyleOf(color: Color) {
  return { background: color.css() };
}

export function colorOf(text: string) {
  return Color.parse(text) ?? new Color(0, 0, 0);
}

export function ratioTextOf(ratio: number) {
  const floored = Math.floor(ratio * 100) / 100;
  return `${floored.toFixed(2)} to 1`;
}

export function gradeOf(ratio: number) {
  if (ratio >= 7) {
    return 'AAA';
  }
  if (ratio >= 4.5) {
    return 'AA';
  }
  if (ratio >= 3) {
    return 'Large text only';
  }
  return 'Too low';
}

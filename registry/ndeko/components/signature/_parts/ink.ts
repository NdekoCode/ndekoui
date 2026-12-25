import type { Stroke } from '@/registry/ndeko/ui/signature-pad';

export const CARD =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export const ENTER =
  'transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-1 starting:opacity-0 motion-reduce:transition-opacity motion-reduce:starting:translate-y-0';

const FEWEST_POINTS = 8;

export function isSigned(strokes: Stroke[]) {
  return strokes.flat().length >= FEWEST_POINTS;
}

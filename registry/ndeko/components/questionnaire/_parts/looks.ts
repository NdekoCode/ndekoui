export const CARD =
  'bg-card hairline-ring ring-border flex w-full flex-col overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export const CHOICE =
  'bg-card hairline-ring ring-border hover:bg-foreground/[0.03] focus-visible:ring-ring/50 aria-checked:bg-primary/8 aria-checked:ring-primary/60 flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-[3px]';

export const STEP =
  'flex flex-col gap-4 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-x-4 starting:opacity-0 motion-reduce:transition-opacity';

export const BAR =
  'bg-foreground/[0.07] block h-1 w-full overflow-hidden rounded-full';

export const BAR_FILL =
  'bg-primary block h-full origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

export function barStyleOf(done: number, total: number) {
  const share = done / total;
  return { transform: `scaleX(${share.toFixed(3)})` };
}

export const CARD =
  'bg-card hairline-ring ring-border flex w-full flex-col overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export const BAR =
  'hairline-b border-border flex min-h-12 flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2';

export const FACT_NAME = 'text-muted-foreground text-xs';

export const FACT_VALUE = 'text-[13px] tabular-nums';

export function msTextOf(milliseconds: number) {
  if (milliseconds < 1000) {
    return `${milliseconds} ms`;
  }
  const seconds = milliseconds / 1000;
  return `${seconds.toFixed(2)} s`;
}

export function tabStopOf(isStop: boolean) {
  if (isStop) {
    return 0;
  }
  return -1;
}

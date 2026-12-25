import type { Side } from './data';
import type { Pane } from './model';

export const PANEL_TITLE =
  'flex h-9 shrink-0 items-center justify-between gap-2 px-3 text-[13px] font-medium';

export function moveLookOf(isUp: boolean) {
  if (isUp) {
    return 'text-success-foreground tabular-nums';
  }
  return 'text-destructive-ink tabular-nums';
}

export const SIDE_LOOK: Record<Side, string> = {
  buy: 'text-success-foreground w-8 font-medium',
  sell: 'text-destructive-ink w-8 font-medium',
};

export function paneLookOf(pane: Pane, shown: Pane) {
  if (pane === shown) {
    return 'flex';
  }
  return 'hidden @5xl:flex';
}

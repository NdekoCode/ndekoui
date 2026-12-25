const REVEAL_MARGIN = 96;

// NOTE: waits for the next frame, so an element the same action just rendered can take the focus.
export function focusLater(selector: string) {
  requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>(selector);
    target?.focus();
  });
}

function scrollBehaviorOf(isCalm: boolean): ScrollBehavior {
  if (isCalm) {
    return 'auto';
  }
  return 'smooth';
}

function reveal(selector: string) {
  const target = document.querySelector(selector);
  const list = target?.closest('.overflow-y-auto');
  if (!target || !list) {
    return;
  }
  const line = target.getBoundingClientRect();
  const frame = list.getBoundingClientRect();
  const above = Math.min(line.top - REVEAL_MARGIN - frame.top, 0);
  const below = Math.max(line.bottom + REVEAL_MARGIN - frame.bottom, 0);
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  list.scrollBy({
    top: above + below,
    behavior: scrollBehaviorOf(preference.matches),
  });
}

export function revealLater(selector: string) {
  const frame = requestAnimationFrame(() => reveal(selector));
  return () => cancelAnimationFrame(frame);
}

export function hasCommand(event: React.KeyboardEvent) {
  return event.ctrlKey || event.metaKey;
}

// NOTE: React sends the keys of a dialog through its parents here, although it is drawn elsewhere in the page.
export function isInside(event: React.KeyboardEvent) {
  const target = event.target;
  return target instanceof Node && event.currentTarget.contains(target);
}

export function holdTyping(event: React.KeyboardEvent) {
  const isEscape = event.key === 'Escape';
  if (!isEscape) {
    event.stopPropagation();
  }
}

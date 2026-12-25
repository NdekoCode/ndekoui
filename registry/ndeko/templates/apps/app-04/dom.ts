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
  const message = target.getBoundingClientRect();
  const frame = list.getBoundingClientRect();
  const above = Math.min(message.top - frame.top, 0);
  const below = Math.max(message.bottom - frame.bottom, 0);
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  list.scrollBy({
    top: above + below,
    behavior: scrollBehaviorOf(preference.matches),
  });
}

/** Scrolls the list only as far as needed to show the message. Returns what cancels it. */
export function revealLater(selector: string) {
  const frame = requestAnimationFrame(() => reveal(selector));
  return () => cancelAnimationFrame(frame);
}

export function hasCommand(event: React.KeyboardEvent) {
  return event.ctrlKey || event.metaKey;
}

/** The keys of a menu drawn outside the app still reach it through React. */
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

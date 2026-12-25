export function focusLater(selector: string) {
  requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>(selector);
    target?.focus();
  });
}

/** Keeps the pointer on the page, whichever shape or handle was pressed. */
export function capturePointer(event: React.PointerEvent<SVGElement>) {
  const page = event.currentTarget.closest('svg');
  try {
    page?.setPointerCapture(event.pointerId);
  } catch {
    // NOTE: the pointer can be gone by now, and the drag then goes on without the capture.
  }
}

export function isMainPress(event: React.PointerEvent) {
  return event.button === 0;
}

export function placeOf(event: React.PointerEvent) {
  return { x: event.clientX, y: event.clientY };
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

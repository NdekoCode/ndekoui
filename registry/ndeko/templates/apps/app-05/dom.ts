export function focusLater(selector: string) {
  requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>(selector);
    target?.focus();
  });
}

export function capturePointer(event: React.PointerEvent) {
  try {
    event.currentTarget.setPointerCapture(event.pointerId);
  } catch {
    // NOTE: the pointer can be gone by now, and the drag then goes on without the capture.
  }
}

export function isMousePress(event: React.PointerEvent) {
  return event.button === 0 && event.pointerType === 'mouse';
}

export function hasCommand(event: React.KeyboardEvent) {
  return event.ctrlKey || event.metaKey;
}

/** The keys of a popover drawn outside the app still reach it through React. */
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

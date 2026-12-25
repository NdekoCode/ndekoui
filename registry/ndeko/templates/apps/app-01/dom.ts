// NOTE: waits for the next frame, so an element the same action just rendered can take the focus.
export function focusLater(selector: string) {
  requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>(selector);
    target?.focus();
  });
}

export function hasCommand(event: React.KeyboardEvent) {
  return event.ctrlKey || event.metaKey;
}

// NOTE: React sends the keys of a menu through its parents here, although it is drawn elsewhere in the page.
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

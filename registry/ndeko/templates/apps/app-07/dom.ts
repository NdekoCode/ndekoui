export function focusLater(selector: string) {
  requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>(selector);
    target?.focus();
    if (target instanceof HTMLInputElement) {
      target.select();
    }
  });
}

export function hasCommand(event: React.KeyboardEvent) {
  return event.ctrlKey || event.metaKey;
}

// NOTE: React sends the keys of a menu or a dialog through its parents here, although it is drawn elsewhere in the page.
export function isFromLayer(event: React.KeyboardEvent) {
  const { target, currentTarget } = event;
  const isInside = target instanceof Node && currentTarget.contains(target);
  return !isInside;
}

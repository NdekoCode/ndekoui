export type Caret = 'kept' | 'start' | 'end';

function placeCaret(target: HTMLElement, caret: Caret) {
  const isField =
    target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement;
  if (!isField || caret === 'kept') {
    return;
  }
  if (caret === 'start') {
    target.setSelectionRange(0, 0);
    return;
  }
  const { length } = target.value;
  target.setSelectionRange(length, length);
}

// NOTE: waits for the next frame, so an element the same action just rendered can take the focus.
export function focusLater(selector: string, caret: Caret = 'kept') {
  requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>(selector);
    if (!target) {
      return;
    }
    target.focus();
    placeCaret(target, caret);
  });
}

export function blockField(id: number) {
  return `[data-block-field="${id}"]`;
}

export function hasCommand(event: React.KeyboardEvent) {
  return event.ctrlKey || event.metaKey;
}

// NOTE: React sends the keys of a menu or a dialog through its parents here, although it is drawn elsewhere in the page.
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

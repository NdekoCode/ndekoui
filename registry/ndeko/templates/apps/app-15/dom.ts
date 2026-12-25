// NOTE: Waits for the next frame, so an element the same action just rendered can take the focus.
export function focusRoom(name: string) {
  requestAnimationFrame(() => {
    const tile = document.querySelector<HTMLElement>(`[data-room="${name}"]`);
    tile?.focus();
  });
}

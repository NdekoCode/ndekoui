/** Waits for the next frame, so an element the same action just rendered can take the focus. */
export function focusOn(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

function scrollIntoBox(boxId: string, id: string, gap: number) {
  const box = document.getElementById(boxId);
  const target = document.getElementById(id);
  if (!box || !target) {
    return;
  }
  const frame = box.getBoundingClientRect();
  const place = target.getBoundingClientRect();
  const above = place.top - gap - frame.top;
  const below = place.bottom + gap - frame.bottom;
  if (above < 0) {
    box.scrollTop += above;
    return;
  }
  if (below > 0) {
    box.scrollTop += below;
  }
}

/** Scrolls the box only as far as needed to show the element, never the page around it. */
export function revealIn(boxId: string, id: string, gap: number) {
  requestAnimationFrame(() => scrollIntoBox(boxId, id, gap));
}

function scrollBehaviorOf(isCalm: boolean): ScrollBehavior {
  if (isCalm) {
    return 'instant';
  }
  return 'smooth';
}

/** Scrolls the box until the element sits at its top. */
export function scrollToStart(boxId: string, id: string, gap: number) {
  const box = document.getElementById(boxId);
  const target = document.getElementById(id);
  if (!box || !target) {
    return;
  }
  const frame = box.getBoundingClientRect();
  const place = target.getBoundingClientRect();
  const offset = place.top - frame.top;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  box.scrollTo({
    top: box.scrollTop + offset - gap,
    behavior: scrollBehaviorOf(preference.matches),
  });
}

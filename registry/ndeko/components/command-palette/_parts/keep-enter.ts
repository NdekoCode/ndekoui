// NOTE: cmdk runs the lit item on every Enter it sees, so a button inside the palette keeps its own.
export function keepEnter(event: React.KeyboardEvent) {
  if (event.key === 'Enter') {
    event.stopPropagation();
  }
}

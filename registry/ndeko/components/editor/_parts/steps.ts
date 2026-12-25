export function steppedIndex(index: number, count: number, isDown: boolean) {
  const most = Math.max(count, 1);
  if (isDown) {
    return (index + 1) % most;
  }
  return (index + most - 1) % most;
}

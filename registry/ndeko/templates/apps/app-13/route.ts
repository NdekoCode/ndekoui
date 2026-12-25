export type Point = {
  x: number;
  y: number;
};

const ROAD_Y = 50;

const METRES_PER_UNIT = 6;

const CLOSE = 0.01;

function gapOf(from: Point, to: Point) {
  const across = Math.abs(from.x - to.x);
  const along = Math.abs(from.y - to.y);
  return across + along;
}

export function pathBetween(from: Point, to: Point): Point[] {
  const isSameRoad = Math.abs(from.x - to.x) < CLOSE;
  if (isSameRoad) {
    return [to];
  }
  const corners = [{ x: from.x, y: ROAD_Y }, { x: to.x, y: ROAD_Y }, to];
  const path: Point[] = [];
  let last = from;
  for (const corner of corners) {
    if (gapOf(last, corner) > CLOSE) {
      path.push(corner);
      last = corner;
    }
  }
  return path;
}

export function lengthOf(from: Point, path: readonly Point[]) {
  let total = 0;
  let last = from;
  for (const point of path) {
    total += gapOf(last, point);
    last = point;
  }
  return total;
}

// NOTE: Moves along the path by `reach`, and gives the new place with the points still ahead.
export function travel(from: Point, path: readonly Point[], reach: number) {
  let place = from;
  let left = reach;
  for (const [index, next] of path.entries()) {
    const gap = gapOf(place, next);
    if (gap > left) {
      const share = left / gap;
      const x = place.x + (next.x - place.x) * share;
      const y = place.y + (next.y - place.y) * share;
      return { place: { x, y }, path: path.slice(index) };
    }
    left -= gap;
    place = next;
  }
  return { place, path: [] };
}

export function metresLabelOf(length: number) {
  const metres = Math.round(length * METRES_PER_UNIT);
  return `${metres} m`;
}

function spotOf(point: Point) {
  return `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
}

export function lineOf(from: Point, path: readonly Point[]) {
  const steps = path.map((point) => `L${spotOf(point)}`);
  return `M${spotOf(from)}${steps.join('')}`;
}

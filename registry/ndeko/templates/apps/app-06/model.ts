import { FIRST_SHAPES, PAGE_HEIGHT, PAGE_WIDTH } from './data';

const SMALLEST = 8;

const DRAG_SLACK_PX = 3;

const SNAP_PX = 5;

const HISTORY = 100;

const ZOOMS: readonly number[] = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

const LARGEST_FIT = 2;

const FIT_MARGIN_PX = 48;

const DUPLICATE_BY = 16;

export type Kind = 'rectangle' | 'ellipse' | 'triangle' | 'text';

export type Tool = 'select' | Kind;

export type Field = 'x' | 'y' | 'width' | 'height';

export type Edge = 'left' | 'middle' | 'right' | 'top' | 'centre' | 'bottom';

export type Corner = {
  name: string;
  isLeft: boolean;
  isTop: boolean;
};

export type Point = {
  x: number;
  y: number;
};

export type Shape = {
  id: number;
  kind: Kind;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  paint: number;
  opacity: number;
  radius: number;
  text: string;
  isHidden: boolean;
  isLocked: boolean;
};

type Shapes = readonly Shape[];

type Grip =
  | { kind: 'move' }
  | { kind: 'resize'; id: number; corner: Corner }
  | { kind: 'draw'; id: number };

type Drag = {
  grip: Grip;
  from: Point;
  before: Shapes;
  isMoving: boolean;
};

type Guides = {
  x?: number;
  y?: number;
};

export type Studio = {
  shapes: Shapes;
  selected: readonly number[];
  tool: Tool;
  zoom: number;
  isFitted: boolean;
  guides: Guides;
  areLayersOpen: boolean;
  isPanelOpen: boolean;
  message: string;
  drag: Drag | null;
  past: readonly Shapes[];
  future: readonly Shapes[];
  /** The last change typed or nudged: the same one again joins it in the history. */
  lastChange: string | null;
  nextId: number;
};

export const CORNERS: readonly Corner[] = [
  { name: 'top-start', isLeft: true, isTop: true },
  { name: 'top-end', isLeft: false, isTop: true },
  { name: 'bottom-start', isLeft: true, isTop: false },
  { name: 'bottom-end', isLeft: false, isTop: false },
];

export const KIND_NAMES: Record<Kind, string> = {
  rectangle: 'Rectangle',
  ellipse: 'Ellipse',
  triangle: 'Triangle',
  text: 'Text',
};

type Size = Pick<Shape, 'width' | 'height'>;

const USUAL_SIZES: Record<Kind, Size> = {
  rectangle: { width: 120, height: 120 },
  ellipse: { width: 120, height: 120 },
  triangle: { width: 120, height: 120 },
  text: { width: 200, height: 32 },
};

function clamp(value: number, lowest: number, highest: number) {
  return Math.min(Math.max(value, lowest), highest);
}

export function cornerPlaceOf(corner: Corner, shape: Shape): Point {
  const { x, y, width, height } = shape;
  const place = { x: x + width, y: y + height };
  if (corner.isLeft) {
    place.x = x;
  }
  if (corner.isTop) {
    place.y = y;
  }
  return place;
}

export function pointsOf({ x, y, width, height }: Shape) {
  const middle = x + width / 2;
  const right = x + width;
  const bottom = y + height;
  return `${middle},${y} ${right},${bottom} ${x},${bottom}`;
}

function withField(shape: Shape, field: Field, value: number): Shape {
  const isPlace = field === 'x' || field === 'y';
  if (isPlace) {
    return { ...shape, [field]: value };
  }
  return { ...shape, [field]: Math.max(value, 1) };
}

const ALIGNMENTS: Record<Edge, (shape: Shape) => Partial<Point>> = {
  left: () => ({ x: 0 }),
  middle: ({ width }) => ({ x: (PAGE_WIDTH - width) / 2 }),
  right: ({ width }) => ({ x: PAGE_WIDTH - width }),
  top: () => ({ y: 0 }),
  centre: ({ height }) => ({ y: (PAGE_HEIGHT - height) / 2 }),
  bottom: ({ height }) => ({ y: PAGE_HEIGHT - height }),
};

function rounded(shape: Shape): Shape {
  return {
    ...shape,
    x: Math.round(shape.x),
    y: Math.round(shape.y),
    width: Math.round(shape.width),
    height: Math.round(shape.height),
  };
}

/** One side of a shape pulled by its start or its end, never smaller than the smallest size. */
function pulled(start: number, length: number, by: number, isStart: boolean) {
  if (!isStart) {
    return { start, length: Math.max(length + by, SMALLEST) };
  }
  const moved = Math.min(by, length - SMALLEST);
  return { start: start + moved, length: length - moved };
}

function stretched(shape: Shape, corner: Corner, across: number, down: number) {
  const wide = pulled(shape.x, shape.width, across, corner.isLeft);
  const tall = pulled(shape.y, shape.height, down, corner.isTop);
  return rounded({
    ...shape,
    x: wide.start,
    width: wide.length,
    y: tall.start,
    height: tall.length,
  });
}

function linesOf(start: number, length: number) {
  return [start, start + length / 2, start + length];
}

type Snap = {
  gap: number;
  line: number;
};

function nearestLine(
  own: readonly number[],
  others: readonly number[],
  reach: number
) {
  let best: Snap | undefined;
  let closest = reach;
  for (const line of own) {
    for (const other of others) {
      const gap = other - line;
      if (Math.abs(gap) < closest) {
        best = { gap, line: other };
        closest = Math.abs(gap);
      }
    }
  }
  return best;
}

export function firstStudio(): Studio {
  return {
    shapes: FIRST_SHAPES,
    selected: [2],
    tool: 'select',
    zoom: 1,
    isFitted: true,
    guides: {},
    areLayersOpen: false,
    isPanelOpen: false,
    message: '',
    drag: null,
    past: [],
    future: [],
    lastChange: null,
    nextId: 20,
  };
}

function changeShape(
  shapes: Shapes,
  id: number,
  change: (shape: Shape) => Shape
) {
  return shapes.map((shape) => {
    if (shape.id === id) {
      return change(shape);
    }
    return shape;
  });
}

export function onlySelectedOf({ shapes, selected }: Studio) {
  if (selected.length !== 1) {
    return undefined;
  }
  return shapes.find((shape) => shape.id === selected[0]);
}

export function isSelected(studio: Studio, id: number) {
  return studio.selected.includes(id);
}

function remember(studio: Studio, before: Shapes): Studio {
  const past = [...studio.past, before].slice(-HISTORY);
  return { ...studio, past, future: [], lastChange: null };
}

function record(studio: Studio) {
  return remember(studio, studio.shapes);
}

function recordOnce(studio: Studio, change: string): Studio {
  if (studio.lastChange === change) {
    return studio;
  }
  return { ...record(studio), lastChange: change };
}

/** Puts these shapes on the page and drops the ones that are gone from the selection. */
function withShapes(studio: Studio, shapes: Shapes): Studio {
  const ids = shapes.map((shape) => shape.id);
  const selected = studio.selected.filter((id) => ids.includes(id));
  return { ...studio, shapes, selected, lastChange: null };
}

export function undo(studio: Studio): Studio {
  const settled = cancelDrag(studio);
  const before = settled.past.at(-1);
  if (!before) {
    return settled;
  }
  return {
    ...withShapes(settled, before),
    past: settled.past.slice(0, -1),
    future: [...settled.future, settled.shapes],
    message: 'Undone',
  };
}

export function redo(studio: Studio): Studio {
  const settled = cancelDrag(studio);
  const after = settled.future.at(-1);
  if (!after) {
    return settled;
  }
  return {
    ...withShapes(settled, after),
    past: [...settled.past, settled.shapes],
    future: settled.future.slice(0, -1),
    message: 'Redone',
  };
}

function selectionAfter(studio: Studio, id: number, adds: boolean) {
  if (!adds) {
    return [id];
  }
  if (isSelected(studio, id)) {
    return studio.selected.filter((other) => other !== id);
  }
  return [...studio.selected, id];
}

export function select(studio: Studio, id: number, adds: boolean): Studio {
  const selected = selectionAfter(studio, id, adds);
  return { ...studio, selected, tool: 'select', lastChange: null };
}

function clearSelection(studio: Studio): Studio {
  return { ...studio, selected: [], lastChange: null };
}

export function selectAll(studio: Studio): Studio {
  const free = studio.shapes.filter((shape) => {
    return !shape.isLocked && !shape.isHidden;
  });
  const selected = free.map((shape) => shape.id);
  return { ...studio, selected, lastChange: null };
}

function firstLookOf(kind: Kind) {
  if (kind === 'text') {
    return { text: 'Your words', paint: 0 };
  }
  return { text: '', paint: 3 };
}

function addShape(studio: Studio, kind: Kind, frame: Point & Size): Studio {
  const id = studio.nextId + 1;
  const same = studio.shapes.filter((shape) => shape.kind === kind);
  const number = same.length + 1;
  const shape: Shape = {
    id,
    kind,
    name: `${KIND_NAMES[kind]} ${number}`,
    ...frame,
    ...firstLookOf(kind),
    opacity: 100,
    radius: 0,
    isHidden: false,
    isLocked: false,
  };
  return {
    ...studio,
    nextId: id,
    shapes: [...studio.shapes, shape],
    selected: [id],
    message: `${KIND_NAMES[kind]} added`,
  };
}

export function placeInCentre(studio: Studio): Studio {
  const { tool } = studio;
  if (tool === 'select') {
    return studio;
  }
  const size = USUAL_SIZES[tool];
  const x = (PAGE_WIDTH - size.width) / 2;
  const y = (PAGE_HEIGHT - size.height) / 2;
  const added = addShape(record(studio), tool, { x, y, ...size });
  return { ...added, tool: 'select' };
}

export function pressShape(
  studio: Studio,
  id: number,
  adds: boolean,
  from: Point
): Studio {
  const isKept = isSelected(studio, id) && !adds;
  let pressed = studio;
  if (!isKept) {
    pressed = select(studio, id, adds);
  }
  if (!isSelected(pressed, id)) {
    return pressed;
  }
  const drag: Drag = {
    grip: { kind: 'move' },
    from,
    before: studio.shapes,
    isMoving: false,
  };
  return { ...pressed, drag };
}

export function pressCorner(
  studio: Studio,
  id: number,
  corner: Corner,
  from: Point
): Studio {
  const drag: Drag = {
    grip: { kind: 'resize', id, corner },
    from,
    before: studio.shapes,
    isMoving: false,
  };
  return { ...studio, drag };
}

export function pressPage(studio: Studio, place: Point, from: Point): Studio {
  const { tool } = studio;
  if (tool === 'select') {
    return clearSelection(studio);
  }
  const added = addShape(studio, tool, {
    x: Math.round(place.x),
    y: Math.round(place.y),
    width: SMALLEST,
    height: SMALLEST,
  });
  const drag: Drag = {
    grip: { kind: 'draw', id: added.nextId },
    from,
    before: studio.shapes,
    isMoving: false,
  };
  return { ...added, drag };
}

function movedShapes(
  studio: Studio,
  before: Shapes,
  across: number,
  down: number
) {
  return before.map((shape) => {
    const moves = isSelected(studio, shape.id) && !shape.isLocked;
    if (!moves) {
      return shape;
    }
    return rounded({ ...shape, x: shape.x + across, y: shape.y + down });
  });
}

/** Pulls the only selected shape onto a line of the page or of another shape, and shows that line. */
function snapped(studio: Studio): Studio {
  const own = onlySelectedOf(studio);
  if (!own) {
    return { ...studio, guides: {} };
  }
  const others = studio.shapes.filter((shape) => {
    return shape.id !== own.id && !shape.isHidden;
  });
  const across = others.flatMap((shape) => linesOf(shape.x, shape.width));
  const down = others.flatMap((shape) => linesOf(shape.y, shape.height));
  const pageAcross = linesOf(0, PAGE_WIDTH);
  const pageDown = linesOf(0, PAGE_HEIGHT);
  const reach = SNAP_PX / studio.zoom;
  const nearX = nearestLine(
    linesOf(own.x, own.width),
    [...pageAcross, ...across],
    reach
  );
  const nearY = nearestLine(
    linesOf(own.y, own.height),
    [...pageDown, ...down],
    reach
  );
  const x = own.x + (nearX?.gap ?? 0);
  const y = own.y + (nearY?.gap ?? 0);
  const shapes = changeShape(studio.shapes, own.id, (shape) => {
    return { ...shape, x, y };
  });
  return { ...studio, shapes, guides: { x: nearX?.line, y: nearY?.line } };
}

export function dragTo(studio: Studio, to: Point): Studio {
  const { drag, zoom } = studio;
  if (!drag) {
    return studio;
  }
  const { grip, from, before } = drag;
  const hasLeft = Math.hypot(to.x - from.x, to.y - from.y) > DRAG_SLACK_PX;
  const isMoving = drag.isMoving || hasLeft;
  if (!isMoving) {
    return studio;
  }
  const across = (to.x - from.x) / zoom;
  const down = (to.y - from.y) / zoom;
  const dragged: Studio = { ...studio, drag: { ...drag, isMoving } };
  if (grip.kind === 'move') {
    const shapes = movedShapes(studio, before, across, down);
    return snapped({ ...dragged, shapes });
  }
  if (grip.kind === 'resize') {
    const shapes = changeShape(before, grip.id, (shape) => {
      return stretched(shape, grip.corner, across, down);
    });
    return { ...dragged, shapes };
  }
  const width = Math.round(Math.max(across, SMALLEST));
  const height = Math.round(Math.max(down, SMALLEST));
  const shapes = changeShape(studio.shapes, grip.id, (shape) => {
    return { ...shape, width, height };
  });
  return { ...dragged, shapes };
}

function areSame(first: Shapes, second: Shapes) {
  return JSON.stringify(first) === JSON.stringify(second);
}

/** A press without a drag draws the shape at its usual size. */
function finishDrawing(studio: Studio, id: number, wasDragged: boolean) {
  const finished: Studio = { ...studio, tool: 'select' };
  if (wasDragged) {
    return finished;
  }
  const shapes = changeShape(studio.shapes, id, (shape) => {
    return { ...shape, ...USUAL_SIZES[shape.kind] };
  });
  return { ...finished, shapes };
}

export function release(studio: Studio): Studio {
  const { drag } = studio;
  if (!drag) {
    return studio;
  }
  let released: Studio = { ...studio, drag: null, guides: {} };
  if (drag.grip.kind === 'draw') {
    released = finishDrawing(released, drag.grip.id, drag.isMoving);
  }
  if (areSame(released.shapes, drag.before)) {
    return released;
  }
  return remember(released, drag.before);
}

export function cancelDrag(studio: Studio): Studio {
  const { drag } = studio;
  if (!drag) {
    return studio;
  }
  return withShapes({ ...studio, drag: null, guides: {} }, drag.before);
}

export function stepBack(studio: Studio): Studio {
  if (studio.drag) {
    return cancelDrag(studio);
  }
  if (studio.tool !== 'select') {
    return { ...studio, tool: 'select' };
  }
  return clearSelection(studio);
}

function isFree(studio: Studio, shape: Shape) {
  return isSelected(studio, shape.id) && !shape.isLocked;
}

function recordAs(studio: Studio, tag: string | null) {
  if (tag === null) {
    return record(studio);
  }
  return recordOnce(studio, tag);
}

/** Changes that share a tag and follow each other are undone together. */
function changeSelected(
  studio: Studio,
  tag: string | null,
  change: (shape: Shape) => Shape
): Studio {
  const hasAny = studio.shapes.some((shape) => isFree(studio, shape));
  if (!hasAny) {
    return studio;
  }
  const shapes = studio.shapes.map((shape) => {
    if (isFree(studio, shape)) {
      return change(shape);
    }
    return shape;
  });
  return { ...recordAs(studio, tag), shapes };
}

export function nudge(studio: Studio, across: number, down: number) {
  return changeSelected(studio, 'nudge', (shape) => {
    return { ...shape, x: shape.x + across, y: shape.y + down };
  });
}

export function setField(studio: Studio, field: Field, value: number) {
  return changeSelected(studio, field, (shape) => {
    return withField(shape, field, value);
  });
}

type Look = Pick<Shape, 'opacity' | 'radius' | 'text' | 'name'>;

export function setLook<Key extends keyof Look>(
  studio: Studio,
  key: Key,
  value: Look[Key]
) {
  return changeSelected(studio, key, (shape) => ({ ...shape, [key]: value }));
}

export function setPaint(studio: Studio, paint: number) {
  return changeSelected(studio, null, (shape) => ({ ...shape, paint }));
}

export function align(studio: Studio, edge: Edge) {
  return changeSelected(studio, null, (shape) => {
    return { ...shape, ...ALIGNMENTS[edge](shape) };
  });
}

export function toggle(
  studio: Studio,
  id: number,
  key: 'isHidden' | 'isLocked'
): Studio {
  const shapes = changeShape(studio.shapes, id, (shape) => {
    return { ...shape, [key]: !shape[key] };
  });
  return { ...record(studio), shapes };
}

function restackWordsOf(isUp: boolean) {
  if (isUp) {
    return 'Moved forward';
  }
  return 'Moved backward';
}

function neighbourOf(index: number, isUp: boolean) {
  if (isUp) {
    return index + 1;
  }
  return index - 1;
}

export function restack(studio: Studio, isUp: boolean): Studio {
  const own = onlySelectedOf(studio);
  if (!own) {
    return studio;
  }
  const index = studio.shapes.indexOf(own);
  const next = neighbourOf(index, isUp);
  const other = studio.shapes[next];
  if (!other) {
    return studio;
  }
  const shapes = [...studio.shapes];
  shapes[index] = other;
  shapes[next] = own;
  return { ...record(studio), shapes, message: restackWordsOf(isUp) };
}

export function duplicate(studio: Studio): Studio {
  const chosen = studio.shapes.filter((shape) => isSelected(studio, shape.id));
  if (chosen.length === 0) {
    return studio;
  }
  const copies = chosen.map((shape, index) => ({
    ...shape,
    id: studio.nextId + index + 1,
    name: `${shape.name} copy`,
    x: shape.x + DUPLICATE_BY,
    y: shape.y + DUPLICATE_BY,
    isLocked: false,
  }));
  return {
    ...record(studio),
    nextId: studio.nextId + copies.length,
    shapes: [...studio.shapes, ...copies],
    selected: copies.map((shape) => shape.id),
    message: 'Duplicated',
  };
}

export function deleteSelected(studio: Studio): Studio {
  const shapes = studio.shapes.filter((shape) => !isFree(studio, shape));
  if (shapes.length === studio.shapes.length) {
    return studio;
  }
  return { ...record(studio), shapes, selected: [], message: 'Deleted' };
}

function nextZoomOf(zoom: number, isIn: boolean) {
  if (isIn) {
    return ZOOMS.find((step) => step > zoom + 0.001);
  }
  return ZOOMS.findLast((step) => step < zoom - 0.001);
}

export function zoomBy(studio: Studio, isIn: boolean): Studio {
  const zoom = nextZoomOf(studio.zoom, isIn);
  if (zoom === undefined) {
    return studio;
  }
  return { ...studio, zoom, isFitted: false };
}

export function fit(studio: Studio, width: number, height: number): Studio {
  const across = (width - FIT_MARGIN_PX) / PAGE_WIDTH;
  const down = (height - FIT_MARGIN_PX * 2) / PAGE_HEIGHT;
  const zoom = clamp(Math.min(across, down), ZOOMS[0], LARGEST_FIT);
  return { ...studio, zoom };
}

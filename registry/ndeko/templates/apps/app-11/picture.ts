export const STYLES = ['Cutout', 'Orbit', 'Weave', 'Skyline'] as const;

export type Style = (typeof STYLES)[number];

export const RATIOS = ['1:1', '4:3', '3:4'] as const;

export type Ratio = (typeof RATIOS)[number];

type Size = {
  width: number;
  height: number;
};

export const SIZES: Record<Ratio, Size> = {
  '1:1': { width: 120, height: 120 },
  '4:3': { width: 160, height: 120 },
  '3:4': { width: 120, height: 160 },
};

export const PALETTES = [
  {
    name: 'Harbour',
    colors: ['var(--series-1)', 'var(--series-2)', 'var(--series-5)'],
  },
  {
    name: 'Orchard',
    colors: ['var(--series-3)', 'var(--series-4)', 'var(--series-2)'],
  },
  {
    name: 'Dusk',
    colors: ['var(--series-5)', 'var(--series-1)', 'var(--series-4)'],
  },
  {
    name: 'Market',
    colors: ['var(--series-4)', 'var(--series-2)', 'var(--series-3)'],
  },
];

const STRENGTHS = [90, 65, 42, 26];

export type Recipe = {
  style: Style;
  ratio: Ratio;
  palette: number;
  detail: number;
};

export type Shape = {
  path: string;
  fill: string;
};

type Point = {
  x: number;
  y: number;
};

type Dice = {
  roll: (below: number) => number;
  between: (low: number, high: number) => number;
  tone: (recipe: Recipe) => string;
};

// NOTE: 32-bit whole number arithmetic, so a seed draws the same picture on the server and in every browser.
function diceOf(seed: number): Dice {
  let state = Math.imul(seed, 2_654_435_761) + 97;

  function roll(below: number) {
    state = (state + 1_831_565_813) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    const mixed = (value ^ (value >>> 14)) >>> 0;
    return mixed % Math.max(below, 1);
  }

  function between(low: number, high: number) {
    const span = Math.max(high - low, 0) + 1;
    return low + roll(span);
  }

  function tone(recipe: Recipe) {
    const color = PALETTES[recipe.palette].colors[roll(3)];
    const strength = STRENGTHS[roll(4)];
    return tintOf(color, strength);
  }

  return { roll, between, tone };
}

function tintOf(color: string, percent: number) {
  return `color-mix(in oklab, ${color} ${percent}%, var(--card))`;
}

function half(value: number) {
  return Math.floor(value / 2);
}

function quarter(value: number) {
  return Math.floor(value / 4);
}

function boxPath(x: number, y: number, width: number, height: number) {
  const start = `M${x.toFixed(1)} ${y.toFixed(1)}`;
  const across = width.toFixed(1);
  const down = height.toFixed(1);
  return `${start}h${across}v${down}h-${across}Z`;
}

function discPath(x: number, y: number, radius: number) {
  const left = (x - radius).toFixed(1);
  const across = (radius * 2).toFixed(1);
  const bend = radius.toFixed(1);
  const arc = `a${bend} ${bend} 0 1 0`;
  return `M${left} ${y.toFixed(1)}${arc} ${across} 0${arc} -${across} 0Z`;
}

function middleOf(first: Point, second: Point): Point {
  return {
    x: (first.x + second.x) / 2,
    y: (first.y + second.y) / 2,
  };
}

function pairOf(point: Point) {
  return `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
}

function leafPath(dice: Dice, x: number, y: number, reach: number) {
  const count = 6 + dice.roll(3);
  const turn = (Math.PI * 2) / count;
  const points = Array.from({ length: count }, (_, corner): Point => {
    const angle = turn * corner;
    const share = dice.between(62, 118) / 100;
    return {
      x: x + Math.cos(angle) * reach * share,
      y: y + Math.sin(angle) * reach * share,
    };
  });
  const start = middleOf(points[count - 1], points[0]);
  const curves = points.map((corner, index) => {
    const next = points[(index + 1) % count];
    const end = middleOf(corner, next);
    return `Q${pairOf(corner)} ${pairOf(end)}`;
  });
  return `M${pairOf(start)}${curves.join('')}Z`;
}

export function shapesOf(seed: number, recipe: Recipe): Shape[] {
  const dice = diceOf(seed);
  const { width, height } = SIZES[recipe.ratio];
  const ground = PALETTES[recipe.palette].colors[dice.roll(3)];
  const back: Shape = {
    path: boxPath(0, 0, width, height),
    fill: tintOf(ground, 14),
  };
  const draw = DRAWERS[recipe.style];
  return [back, ...draw(dice, recipe)];
}

function cutoutOf(dice: Dice, recipe: Recipe) {
  const { width, height } = SIZES[recipe.ratio];
  const count = 3 + recipe.detail;
  const shapes: Shape[] = [];
  for (let place = 0; place < count; place += 1) {
    const x = dice.between(0, width);
    const y = dice.between(0, height);
    const most = Math.max(58 - place * 5, 12);
    const reach = dice.between(half(most), most);
    const path = leafPath(dice, x, y, reach);
    const fill = dice.tone(recipe);
    shapes.push({ path, fill });
  }
  return shapes;
}

function orbitOf(dice: Dice, recipe: Recipe) {
  const { width, height } = SIZES[recipe.ratio];
  const x = dice.between(quarter(width), quarter(width * 3));
  const y = dice.between(quarter(height), quarter(height * 3));
  const rings = 4 + half(recipe.detail);
  const widest = Math.max(width, height) * 0.62;
  const shapes: Shape[] = [];
  for (let ring = 0; ring < rings; ring += 1) {
    const share = 1 - ring / rings;
    const path = discPath(x, y, widest * share);
    const fill = dice.tone(recipe);
    shapes.push({ path, fill });
  }
  for (let moon = 0; moon < recipe.detail; moon += 1) {
    const moonX = dice.between(6, width - 6);
    const moonY = dice.between(6, height - 6);
    const radius = dice.between(2, 9);
    const path = discPath(moonX, moonY, radius);
    const fill = dice.tone(recipe);
    shapes.push({ path, fill });
  }
  return shapes;
}

function tileSideOf(detail: number) {
  if (detail <= 3) {
    return 40;
  }
  if (detail <= 6) {
    return 20;
  }
  return 10;
}

function weaveOf(dice: Dice, recipe: Recipe) {
  const { width, height } = SIZES[recipe.ratio];
  const side = tileSideOf(recipe.detail);
  const shapes: Shape[] = [];
  for (let y = 0; y < height; y += side) {
    for (let x = 0; x < width; x += side) {
      const path = tilePath(dice.roll(5), x, y, side);
      const fill = dice.tone(recipe);
      shapes.push({ path, fill });
    }
  }
  return shapes;
}

function tilePath(kind: number, x: number, y: number, side: number) {
  const right = x + side;
  const bottom = y + side;
  const arc = `A${side} ${side} 0 0 1`;
  if (kind === 0) {
    return `M${x} ${y}H${right}${arc} ${x} ${bottom}Z`;
  }
  if (kind === 1) {
    return `M${right} ${y}V${bottom}${arc} ${x} ${y}Z`;
  }
  if (kind === 2) {
    return `M${right} ${bottom}H${x}${arc} ${right} ${y}Z`;
  }
  if (kind === 3) {
    return `M${x} ${bottom}V${y}${arc} ${right} ${bottom}Z`;
  }
  return boxPath(x, y, side, side);
}

function sunOf(dice: Dice, recipe: Recipe): Shape {
  const { width, height } = SIZES[recipe.ratio];
  const x = dice.between(20, width - 20);
  const y = dice.between(18, half(height));
  const radius = dice.between(8, 20);
  const path = discPath(x, y, radius);
  const fill = dice.tone(recipe);
  return { path, fill };
}

function skylineOf(dice: Dice, recipe: Recipe) {
  const { width, height } = SIZES[recipe.ratio];
  const narrowest = Math.max(26 - recipe.detail * 2, 0);
  const shapes = [sunOf(dice, recipe)];
  for (let layer = 0; layer < 3; layer += 1) {
    const fill = dice.tone(recipe);
    const roofline = Math.floor((height * (4 + layer * 2)) / 12);
    let x = 0;
    while (x < width) {
      const tower = dice.between(half(narrowest) + 2, narrowest + 4);
      const top = roofline + dice.roll(quarter(height));
      const y = Math.min(top, height - 4);
      const shown = Math.min(tower, width - x);
      shapes.push({ path: boxPath(x, y, shown, height - y), fill });
      x += tower;
    }
  }
  return shapes;
}

const DRAWERS: Record<Style, (dice: Dice, recipe: Recipe) => Shape[]> = {
  Cutout: cutoutOf,
  Orbit: orbitOf,
  Weave: weaveOf,
  Skyline: skylineOf,
};

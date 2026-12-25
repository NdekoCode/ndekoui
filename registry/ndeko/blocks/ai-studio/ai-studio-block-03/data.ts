export const STYLES = ['Watercolour', 'Paper cut', 'Photograph', 'Ink'];

export type Ratio = 'square' | 'wide' | 'tall';

export const RATIO_LABELS: Record<Ratio, string> = {
  square: 'Square',
  wide: 'Wide',
  tall: 'Tall',
};

export const RATIO_CLASSES: Record<Ratio, string> = {
  square: 'aspect-square',
  wide: 'aspect-video',
  tall: 'aspect-[3/4]',
};

export const IDEAS = [
  'Hills behind a small harbour',
  'First snow on the pass',
  'Late summer over the fields',
];

export type Order = {
  prompt: string;
  style: string;
  ratio: Ratio;
  count: number;
  seed: number;
};

export type Shot = {
  id: number;
  seed: number;
  prompt: string;
  style: string;
  ratio: Ratio;
  isKept: boolean;
};

export const STARTING_ORDER: Order = {
  prompt: IDEAS[0],
  style: STYLES[0],
  ratio: 'square',
  count: 4,
  seed: 100,
};

export function shotsOf(order: Order, firstId: number): Shot[] {
  return Array.from({ length: order.count }, (_, place) => ({
    id: firstId + place,
    seed: order.seed + place * 17,
    prompt: order.prompt,
    style: order.style,
    ratio: order.ratio,
    isKept: false,
  }));
}

export function withKept(shots: Shot[], id: number) {
  return shots.map((shot) => {
    if (shot.id !== id) {
      return shot;
    }
    return { ...shot, isKept: !shot.isKept };
  });
}

export const STARTING_SHOTS = withKept(shotsOf(STARTING_ORDER, 0), 0);

export function altOf(shot: Shot) {
  return `${shot.prompt}, ${shot.style}, seed ${shot.seed}`;
}

export function listed(shots: Shot[], showsKept: boolean) {
  const wanted = shots.filter((shot) => shot.isKept || !showsKept);
  return wanted.toReversed();
}

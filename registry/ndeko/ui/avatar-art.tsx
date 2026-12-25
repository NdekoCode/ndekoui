import { hashOf } from '@/registry/ndeko/lib/seeded';
import { cn } from '@/registry/ndeko/lib/utils';

const ART =
  'block size-16 shrink-0 overflow-hidden [&>svg]:block [&>svg]:size-full';

const SIDE = 100;

const SKINS = [
  '#F6D3BD',
  '#EBB994',
  '#D49A6E',
  '#AC7349',
  '#82502F',
  '#58351F',
];

const HAIRS = [
  '#26211F',
  '#5A3825',
  '#96552C',
  '#D59E4C',
  '#B9482F',
  '#8C8C96',
  '#3F4C8F',
];

const LINE_INK = '#2A2422';

export type ArtStyle =
  'face' | 'critter' | 'rings' | 'tiles' | 'initials' | 'pixel';

export const ART_STYLES: readonly ArtStyle[] = [
  'face',
  'critter',
  'rings',
  'tiles',
  'initials',
  'pixel',
];

export const ART_STYLE_LABELS: Record<ArtStyle, string> = {
  face: 'Face',
  critter: 'Critter',
  rings: 'Rings',
  tiles: 'Tiles',
  initials: 'Initials',
  pixel: 'Pixel',
};

export type ArtPalette = {
  name: string;
  ground: string;
  colors: readonly [string, string, string, string];
};

export const PALETTES: readonly ArtPalette[] = [
  {
    name: 'Harbour',
    ground: '#DCE6F2',
    colors: ['#27446E', '#4F7CAC', '#E2A24B', '#C9583F'],
  },
  {
    name: 'Orchard',
    ground: '#E3EBD5',
    colors: ['#36543B', '#76975A', '#D9893F', '#B5443C'],
  },
  {
    name: 'Clay',
    ground: '#F2E0D3',
    colors: ['#6D3B2E', '#C46F4C', '#E3AE67', '#4E7271'],
  },
  {
    name: 'Heather',
    ground: '#E8E1F0',
    colors: ['#4B3C73', '#8A74B8', '#D88C9A', '#5E8C94'],
  },
  {
    name: 'Slate',
    ground: '#E2E4E8',
    colors: ['#2E3440', '#6A7385', '#9FA8B8', '#C0713F'],
  },
  {
    name: 'Lagoon',
    ground: '#D6ECE8',
    colors: ['#1E5659', '#3F9490', '#E6B455', '#D0614F'],
  },
];

export type ArtShape = 'circle' | 'rounded' | 'square';

const SHAPE_RADIUS: Record<ArtShape, number> = {
  circle: 50,
  rounded: 22,
  square: 0,
};

const SHAPE_CLASS: Record<ArtShape, string> = {
  circle: 'rounded-full',
  rounded: 'rounded-[22%]',
  square: 'rounded-none',
};

export type FaceFeature =
  'skin' | 'hair' | 'hairColor' | 'eyes' | 'mouth' | 'extra';

export const FACE_FEATURES: readonly FaceFeature[] = [
  'skin',
  'hair',
  'hairColor',
  'eyes',
  'mouth',
  'extra',
];

// NOTE: these labels are also hashed to draw a feature, so changing one changes every face.
export const FACE_FEATURE_LABELS: Record<FaceFeature, string> = {
  skin: 'Skin',
  hair: 'Hair',
  hairColor: 'Hair color',
  eyes: 'Eyes',
  mouth: 'Mouth',
  extra: 'Extra',
};

export const FACE_FEATURE_CHOICES: Record<FaceFeature, readonly string[]> = {
  skin: ['Porcelain', 'Sand', 'Honey', 'Amber', 'Chestnut', 'Espresso'],
  hair: ['Short', 'Bob', 'Curls', 'Bun', 'Buzz cut', 'Long'],
  hairColor: ['Black', 'Brown', 'Auburn', 'Blond', 'Red', 'Grey', 'Blue'],
  eyes: ['Dots', 'Happy', 'Wide', 'Wink'],
  mouth: ['Smile', 'Laugh', 'Calm', 'Smirk'],
  extra: ['None', 'Glasses', 'Earrings', 'Freckles', 'Beard'],
};

/** The chosen position in `FACE_FEATURE_CHOICES`, per feature. A missing one is drawn from the seed. */
export type FaceChoices = Partial<Record<FaceFeature, number>>;

export type ArtOptions = {
  seed: string;
  style?: ArtStyle;
  /** A position in `PALETTES`. Without it the palette is drawn from the seed. */
  palette?: number;
  shape?: ArtShape;
  face?: FaceChoices;
};

function picked(seed: string, part: string, count: number) {
  const hash = hashOf(`${part}/${seed}/${part}`);
  const mixed = hash ^ (hash >>> 15);
  const spread = Math.imul(mixed, 2246822519);
  const settled = spread ^ (spread >>> 13);
  const unsigned = settled >>> 0;
  return unsigned % count;
}

export function faceChoiceOf(
  face: FaceChoices,
  feature: FaceFeature,
  seed: string
) {
  const count = FACE_FEATURE_CHOICES[feature].length;
  const drawn = picked(seed, FACE_FEATURE_LABELS[feature], count);
  const choice = face[feature] ?? drawn;
  return Math.min(choice, count - 1);
}

export function paletteIndexOf(options: ArtOptions) {
  const count = PALETTES.length;
  const drawn = picked(options.seed, 'palette', count);
  const index = options.palette ?? drawn;
  return Math.min(index, count - 1);
}

function colorAt(palette: ArtPalette, index: number) {
  return palette.colors[index % palette.colors.length];
}

function firstLetterOf(word: string) {
  const [letter = ''] = word;
  return letter.toUpperCase();
}

export function initialsOf(name: string) {
  const words = name.split(/\p{White_Space}+/u).filter(Boolean);
  const ends = words.slice(0, 1).concat(words.slice(1).slice(-1));
  return ends.map(firstLetterOf).join('');
}

function escaped(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function hairBehind(style: number, color: string) {
  switch (style) {
    case 1:
      return `<path fill="${color}" d="M25 46C23 22 37 14 50 14S77 22 75 46L76 63C76 71 66 71 64 65H36C34 71 24 71 24 63Z"/>`;
    case 3:
      return `<circle fill="${color}" cx="50" cy="14" r="9"/>`;
    case 5:
      return `<path fill="${color}" d="M24 48C21 22 36 13 50 13S79 22 76 48L80 84C72 90 62 88 60 80H40C38 88 28 90 20 84Z"/>`;
    default:
      return '';
  }
}

const CURLS = [
  [32, 34, 8],
  [39, 25, 9],
  [50, 21, 10],
  [61, 25, 9],
  [68, 34, 8],
];

function hairInFront(style: number, color: string) {
  switch (style) {
    case 0:
    case 3:
      return `<path fill="${color}" d="M28 45C25 24 38 17 52 17S75 26 72 45C70 37 65 33 58 31 47 35 36 33 32 35 30 38 29 41 28 45Z"/>`;
    case 1:
      return `<path fill="${color}" d="M29 43C28 26 39 20 50 20S72 26 71 43C63 42 56 37 51 30 47 37 38 42 29 43Z"/>`;
    case 2:
      return CURLS.map(
        ([x, y, r]) => `<circle fill="${color}" cx="${x}" cy="${y}" r="${r}"/>`
      ).join('');
    case 4:
      return `<path fill="${color}" opacity="0.7" d="M30 41C30 27 39 22 50 22S70 27 70 41C65 33 58 30 50 30S35 33 30 41Z"/>`;
    default:
      return `<path fill="${color}" d="M28 48C27 26 38 19 50 19S73 26 72 48C66 44 57 36 50 25 43 36 34 44 28 48Z"/>`;
  }
}

function happyEye(x: number) {
  const start = x - 4;
  const end = x + 4;
  return `<path d="M${start} 49Q${x} 44 ${end} 49" fill="none" stroke="${LINE_INK}" stroke-width="2.2" stroke-linecap="round"/>`;
}

function dotEye(x: number) {
  return `<circle cx="${x}" cy="48" r="2.4" fill="${LINE_INK}"/>`;
}

function wideEye(x: number) {
  return `<circle cx="${x}" cy="48" r="4.4" fill="#FFF"/><circle cx="${x}" cy="48.4" r="2.5" fill="${LINE_INK}"/>`;
}

function eyesOf(style: number) {
  switch (style) {
    case 0:
      return dotEye(42) + dotEye(58);
    case 1:
      return happyEye(42) + happyEye(58);
    case 2:
      return wideEye(42) + wideEye(58);
    default:
      return dotEye(42) + happyEye(58);
  }
}

function mouthLine(path: string) {
  return `<path d="${path}" fill="none" stroke="${LINE_INK}" stroke-width="2" stroke-linecap="round"/>`;
}

function mouthOf(style: number) {
  switch (style) {
    case 0:
      return mouthLine('M44 58Q50 64 56 58');
    case 1:
      return '<path d="M43 57H57C57 63 54 66 50 66S43 63 43 57Z" fill="#7A2E2B"/><path d="M45 57H55V59.4H45Z" fill="#FFF"/>';
    case 2:
      return mouthLine('M45 60H55');
    default:
      return mouthLine('M45 60Q52 62 57 57');
  }
}

function beardOf(color: string) {
  return `<path fill="${color}" d="M30 48C31 58 40 55 50 55S69 58 70 48C71 64 63 72 50 72S29 64 30 48Z"/>`;
}

const FRECKLES = [
  [36, 54],
  [39, 56],
  [42, 54],
  [58, 54],
  [61, 56],
  [64, 54],
];

function extraOf(style: number, accent: string) {
  switch (style) {
    case 1:
      return `<g fill="none" stroke="${LINE_INK}" stroke-width="1.8"><circle cx="41.5" cy="48" r="7"/><circle cx="58.5" cy="48" r="7"/><path d="M48.5 47Q50 45.8 51.5 47M34.5 47L30 45.5M65.5 47L70 45.5"/></g>`;
    case 2:
      return `<circle cx="29.5" cy="56.5" r="2.4" fill="${accent}"/><circle cx="70.5" cy="56.5" r="2.4" fill="${accent}"/>`;
    case 3:
      return FRECKLES.map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="0.9" fill="#8A4B32" opacity="0.7"/>`
      ).join('');
    default:
      return '';
  }
}

const BEARD_CHOICE = 4;

function faceOf(options: ArtOptions, palette: ArtPalette) {
  const { seed, face = {} } = options;
  const choice = (feature: FaceFeature) => faceChoiceOf(face, feature, seed);
  const skin = SKINS[choice('skin')];
  const hairColor = HAIRS[choice('hairColor')];
  const hair = choice('hair');
  const extra = choice('extra');
  const hasBeard = extra === BEARD_CHOICE;
  const shirt = colorAt(palette, picked(seed, 'shirt', 4));
  const accent = colorAt(palette, 2);
  const parts = [
    hairBehind(hair, hairColor),
    `<path fill="${shirt}" d="M15 100C15 82 32 77 50 77S85 82 85 100Z"/><path fill="${skin}" d="M43 62H57V77A7 7 0 0 1 43 77Z"/><path d="M43 69Q50 75 57 69V72Q50 78 43 72Z" fill="#000" opacity="0.1"/>`,
    `<circle fill="${skin}" cx="29.5" cy="49" r="4.5"/><circle fill="${skin}" cx="70.5" cy="49" r="4.5"/><path fill="${skin}" d="M30 42C30 28 38 22 50 22S70 28 70 42V50C70 64 61 71 50 71S30 64 30 50Z"/>`,
    hasBeard && beardOf(hairColor),
    hairInFront(hair, hairColor),
    '<path d="M50 50V54.5" stroke="#000" stroke-opacity="0.18" stroke-width="2" stroke-linecap="round"/>',
    eyesOf(choice('eyes')),
    mouthOf(choice('mouth')),
    extraOf(extra, accent),
  ];
  return parts.filter(Boolean).join('');
}

function earsOf(style: number, color: string) {
  switch (style) {
    case 0:
      return `<path fill="${color}" d="M22 46L25 17 45 34ZM78 46L75 17 55 34Z"/>`;
    case 1:
      return `<circle fill="${color}" cx="28" cy="31" r="11"/><circle fill="${color}" cx="72" cy="31" r="11"/>`;
    case 2:
      return `<ellipse fill="${color}" cx="36" cy="21" rx="7" ry="18" transform="rotate(-10 36 21)"/><ellipse fill="${color}" cx="64" cy="21" rx="7" ry="18" transform="rotate(10 64 21)"/>`;
    default:
      return `<path d="M50 34V17" stroke="${color}" stroke-width="4" stroke-linecap="round"/><circle fill="${color}" cx="50" cy="14" r="6"/>`;
  }
}

function critterEye(x: number) {
  return `<circle cx="${x}" cy="51" r="5.5" fill="#FFF"/><circle cx="${x}" cy="51.6" r="3" fill="${LINE_INK}"/>`;
}

const CRITTER_SMILES = [
  'M44 69Q50 75 56 69',
  'M43 70Q46.5 74 50 70Q53.5 74 57 70',
  'M46 71H54',
];

function critterOf(seed: string, palette: ArtPalette) {
  const coat = colorAt(palette, picked(seed, 'coat', 4));
  const gap = 11 + picked(seed, 'gap', 5);
  const smile = CRITTER_SMILES[picked(seed, 'smile', 3)];
  const parts = [
    earsOf(picked(seed, 'ears', 4), coat),
    `<path fill="${coat}" d="M16 100C14 52 28 30 50 30S86 52 84 100Z"/><ellipse cx="50" cy="67" rx="20" ry="14" fill="${palette.ground}"/>`,
    critterEye(50 - gap),
    critterEye(50 + gap),
    `<path d="M46.5 62H53.5L50 66Z" fill="${LINE_INK}" stroke="${LINE_INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="${smile}" fill="none" stroke="${LINE_INK}" stroke-width="2" stroke-linecap="round"/>`,
  ];
  return parts.join('');
}

const RING_RADII = [40, 29, 18];

function ringOf(
  seed: string,
  palette: ArtPalette,
  radius: number,
  index: number
) {
  const part = `ring-${index}`;
  const color = colorAt(palette, picked(seed, part, 4) + index);
  const length = 2 * Math.PI * radius;
  const share = 0.4 + picked(seed, `${part}-share`, 5) * 0.1;
  const drawn = length * share;
  const rest = length - drawn;
  const turn = picked(seed, `${part}-turn`, 12) * 30;
  return `<circle cx="50" cy="50" r="${radius}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${drawn.toFixed(1)} ${rest.toFixed(1)}" transform="rotate(${turn} 50 50)"/>`;
}

function ringsOf(seed: string, palette: ArtPalette) {
  const rings = RING_RADII.map((radius, index) =>
    ringOf(seed, palette, radius, index)
  );
  const core = colorAt(palette, picked(seed, 'core', 4));
  return `${rings.join('')}<circle cx="50" cy="50" r="7" fill="${core}"/>`;
}

function tileOf(
  shape: number,
  color: string,
  x: number,
  y: number,
  side: number
) {
  const endX = x + side;
  const endY = y + side;
  const half = side / 2;
  const middleX = x + half;
  const middleY = y + half;
  switch (shape) {
    case 0:
      return `<path fill="${color}" d="M${x} ${y}H${endX}A${side} ${side} 0 0 1 ${x} ${endY}Z"/>`;
    case 1:
      return `<path fill="${color}" d="M${endX} ${endY}H${x}A${side} ${side} 0 0 1 ${endX} ${y}Z"/>`;
    case 2:
      return `<circle fill="${color}" cx="${middleX}" cy="${middleY}" r="${half}"/>`;
    case 3:
      return `<path fill="${color}" d="M${x} ${y}H${endX}V${middleY}H${x}Z"/>`;
    case 4:
      return `<path fill="${color}" d="M${x} ${y}H${endX}L${x} ${endY}Z"/>`;
    default:
      return '';
  }
}

function tilesOf(seed: string, palette: ArtPalette) {
  const side = SIDE / 3;
  let tiles = '';
  for (let index = 0; index < 9; index += 1) {
    const column = index % 3;
    const row = Math.floor(index / 3);
    const shape = picked(seed, `tile-${index}`, 6);
    const color = colorAt(palette, picked(seed, `paint-${index}`, 4));
    tiles += tileOf(shape, color, column * side, row * side, side);
  }
  return tiles;
}

const STRIPES = [0, 1, 2, 3, 4, 5, 6, 7];

const WAVES = [0, 1, 2, 3, 4];

const ARCS = [1, 2, 3, 4];

function stripeOf(index: number, color: string) {
  const start = index * 24 - 60;
  const end = start + 100;
  return `<path d="M${start} 100L${end} 0" stroke="${color}" stroke-width="8"/>`;
}

function waveOf(index: number, color: string) {
  const y = index * 24 + 2;
  const crest = y - 12;
  return `<path d="M-10 ${y}Q5 ${crest} 20 ${y}T50 ${y}T80 ${y}T110 ${y}" fill="none" stroke="${color}" stroke-width="6"/>`;
}

function arcOf(index: number, color: string) {
  const radius = index * 22;
  return `<circle cx="0" cy="100" r="${radius}" fill="none" stroke="${color}" stroke-width="8"/>`;
}

function patternOf(style: number, color: string) {
  switch (style) {
    case 0:
      return STRIPES.map((index) => stripeOf(index, color)).join('');
    case 1:
      return WAVES.map((index) => waveOf(index, color)).join('');
    case 2:
      return ARCS.map((index) => arcOf(index, color)).join('');
    default:
      return `<path fill="${color}" d="M0 0H100L0 100Z"/>`;
  }
}

function initialsArtOf(seed: string, palette: ArtPalette) {
  const ground = colorAt(palette, picked(seed, 'ground', 2));
  const pattern = patternOf(picked(seed, 'pattern', 4), '#FFFFFF');
  const letters = escaped(initialsOf(seed));
  return `<path fill="${ground}" d="M0 0H100V100H0Z"/><g opacity="0.12">${pattern}</g><text x="50" y="51" fill="#FFF" font-family="ui-sans-serif,system-ui,sans-serif" font-size="40" font-weight="600" text-anchor="middle" dominant-baseline="central">${letters}</text>`;
}

const PIXEL_SIDE = 12;

function pixelOf(fill: string, x: number, y: number) {
  return `<path fill="${fill}" d="M${x} ${y}h12v12h-12Z"/>`;
}

function pixelsOf(seed: string, palette: ArtPalette) {
  const main = picked(seed, 'main', 4);
  const mainColor = colorAt(palette, main);
  const secondColor = colorAt(palette, main + 1);
  const fills = [mainColor, mainColor, secondColor];
  let pixels = '';
  for (let index = 0; index < 18; index += 1) {
    const column = index % 3;
    const row = Math.floor(index / 3);
    const roll = picked(seed, `pixel-${index}`, 5);
    const isEmpty = roll >= fills.length;
    if (isEmpty) {
      continue;
    }
    const fill = fills[roll];
    const y = 14 + row * PIXEL_SIDE;
    const left = 14 + column * PIXEL_SIDE;
    const right = 14 + (5 - column) * PIXEL_SIDE;
    pixels += pixelOf(fill, left, y);
    pixels += pixelOf(fill, right, y);
  }
  return `<g shape-rendering="crispEdges">${pixels}</g>`;
}

function drawingOf(options: ArtOptions, palette: ArtPalette) {
  const { seed, style = 'face' } = options;
  switch (style) {
    case 'face':
      return faceOf(options, palette);
    case 'critter':
      return critterOf(seed, palette);
    case 'rings':
      return ringsOf(seed, palette);
    case 'tiles':
      return tilesOf(seed, palette);
    case 'initials':
      return initialsArtOf(seed, palette);
    case 'pixel':
      return pixelsOf(seed, palette);
  }
}

/** The avatar as an SVG document. The same options always give the same text. */
export function avatarSvg(options: ArtOptions, size: number) {
  const { shape = 'circle' } = options;
  const palette = PALETTES[paletteIndexOf(options)];
  const drawing = drawingOf(options, palette);
  const radius = SHAPE_RADIUS[shape];
  const clip = `art-${radius}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}"><clipPath id="${clip}"><rect width="100" height="100" rx="${radius}"/></clipPath><g clip-path="url(#${clip})"><path fill="${palette.ground}" d="M0 0H100V100H0Z"/>${drawing}</g></svg>`;
}

export function avatarDataUrl(options: ArtOptions, size: number) {
  const encoded = avatarSvg(options, size)
    .replaceAll('%', '%25')
    .replaceAll('#', '%23')
    .replaceAll('"', "'")
    .replaceAll('<', '%3C')
    .replaceAll('>', '%3E');
  return `data:image/svg+xml;charset=utf-8,${encoded}`;
}

function roleOf(isNamed: boolean) {
  if (isNamed) {
    return 'img';
  }
  return undefined;
}

export type AvatarArtProps = {
  options: ArtOptions;
  /** The accessible name. Without it the picture is decorative. */
  label?: string;
  className?: string;
};

export function AvatarArt({ options, label, className }: AvatarArtProps) {
  const { shape = 'circle' } = options;
  const isNamed = label !== undefined;
  const isDecorative = !isNamed;
  // NOTE: the only text taken from the seed is the initials, and `escaped` makes them safe.
  const markup = { __html: avatarSvg(options, 100) };

  return (
    <span
      data-slot='avatar-art'
      role={roleOf(isNamed)}
      aria-label={label}
      aria-hidden={isDecorative || undefined}
      className={cn(ART, SHAPE_CLASS[shape], className)}
      dangerouslySetInnerHTML={markup}
    />
  );
}

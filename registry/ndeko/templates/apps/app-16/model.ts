import type { Dispatch, SetStateAction } from 'react';

import {
  ART_STYLE_LABELS,
  ART_STYLES,
  FACE_FEATURE_CHOICES,
  FACE_FEATURE_LABELS,
  FACE_FEATURES,
  faceChoiceOf,
  paletteIndexOf,
  PALETTES,
  type ArtOptions,
  type ArtStyle,
  type FaceChoices,
  type FaceFeature,
} from '@/registry/ndeko/ui/avatar-art';

import {
  GENERAL_TABS,
  SEEDS,
  SHAPES,
  TABS,
  type FileSize,
  type Tab,
} from './data';

const SHELF_LIMIT = 12;

const PAST_LIMIT = 40;

export const TAB_LABELS: Record<Tab, string> = {
  style: 'Style',
  colors: 'Colors',
  shape: 'Shape',
  ...FACE_FEATURE_LABELS,
};

type Art = Required<ArtOptions>;

export type Choice = {
  label: string;
  art: Art;
  isChosen: boolean;
};

export type Keepsake = {
  id: number;
  art: Art;
};

export type Studio = {
  art: Art;
  past: readonly Art[];
  future: readonly Art[];
  shelf: readonly Keepsake[];
  nextKeepsake: number;
  rolls: number;
  // NOTE: While a name is being typed, its letters count as one step to undo.
  isTyping: boolean;
  tab: Tab;
  size: FileSize;
  spoken: string;
};

export type StudioProps = {
  studio: Studio;
  setStudio: Dispatch<SetStateAction<Studio>>;
};

function drawn(seed: string, style: ArtStyle, palette: number): Art {
  return { seed, style, palette, shape: 'circle', face: {} };
}

export const FIRST_STUDIO: Studio = {
  art: drawn('Juniper Vale', 'face', 1),
  past: [],
  future: [],
  shelf: [
    { id: 1, art: drawn('Caspian Wold', 'critter', 2) },
    { id: 2, art: drawn('Mabel Quist', 'pixel', 4) },
    { id: 3, art: drawn('Silas Brook', 'rings', 0) },
  ],
  nextKeepsake: 4,
  rolls: 0,
  isTyping: false,
  tab: 'style',
  size: '256',
  spoken: '',
};

function isSameArt(first: Art, second: Art) {
  const hasSameSeed = first.seed === second.seed;
  const hasSameStyle = first.style === second.style;
  const hasSamePalette = first.palette === second.palette;
  const hasSameShape = first.shape === second.shape;
  const hasSameFace = FACE_FEATURES.every(
    (feature) => first.face[feature] === second.face[feature]
  );
  const parts = [
    hasSameSeed,
    hasSameStyle,
    hasSamePalette,
    hasSameShape,
    hasSameFace,
  ];
  return parts.every(Boolean);
}

export function tabsOf(art: Art) {
  if (art.style === 'face') {
    return TABS;
  }
  return GENERAL_TABS;
}

function shownTabOf(art: Art, tab: Tab) {
  if (tabsOf(art).includes(tab)) {
    return tab;
  }
  return 'style';
}

function withArt(studio: Studio, art: Art): Studio {
  if (isSameArt(art, studio.art)) {
    return studio;
  }
  const past = [...studio.past, studio.art];
  return {
    ...studio,
    art,
    past: past.slice(-PAST_LIMIT),
    future: [],
    isTyping: false,
    tab: shownTabOf(art, studio.tab),
  };
}

export function withName(studio: Studio, seed: string): Studio {
  const art = { ...studio.art, seed };
  if (studio.isTyping) {
    return { ...studio, art };
  }
  return { ...withArt(studio, art), isTyping: true };
}

function styleChoicesOf(art: Art): Choice[] {
  return ART_STYLES.map((style) => ({
    label: ART_STYLE_LABELS[style],
    art: { ...art, style },
    isChosen: art.style === style,
  }));
}

function colorChoicesOf(art: Art): Choice[] {
  return PALETTES.map((palette, index) => ({
    label: palette.name,
    art: { ...art, palette: index },
    isChosen: paletteIndexOf(art) === index,
  }));
}

function shapeChoicesOf(art: Art): Choice[] {
  return SHAPES.map(({ shape, label }) => ({
    label,
    art: { ...art, shape },
    isChosen: art.shape === shape,
  }));
}

function featureChoicesOf(art: Art, feature: FaceFeature): Choice[] {
  const current = faceChoiceOf(art.face, feature, art.seed);
  return FACE_FEATURE_CHOICES[feature].map((label, index) => ({
    label,
    art: { ...art, face: { ...art.face, [feature]: index } },
    isChosen: current === index,
  }));
}

export function choicesOf({ art, tab }: Studio) {
  switch (tab) {
    case 'style':
      return styleChoicesOf(art);
    case 'colors':
      return colorChoicesOf(art);
    case 'shape':
      return shapeChoicesOf(art);
    default:
      return featureChoicesOf(art, tab);
  }
}

export function withChoice(studio: Studio, choice: Choice): Studio {
  const spoken = `${TAB_LABELS[studio.tab]}: ${choice.label}`;
  return { ...withArt(studio, choice.art), spoken };
}

function withTabMoved(studio: Studio, step: 1 | -1): Studio {
  const tabs = tabsOf(studio.art);
  const current = Math.max(tabs.indexOf(studio.tab), 0);
  const next = (current + step + tabs.length) % tabs.length;
  return { ...studio, tab: tabs[next] };
}

function rolledFaceOf(rolls: number) {
  const face: FaceChoices = {};
  for (const [index, feature] of FACE_FEATURES.entries()) {
    const weight = index + 1;
    const count = FACE_FEATURE_CHOICES[feature].length;
    face[feature] = (rolls * weight + weight) % count;
  }
  return face;
}

export function withRoll(studio: Studio): Studio {
  const rolls = studio.rolls + 1;
  const seed = SEEDS[(rolls * 5) % SEEDS.length];
  const art = {
    ...studio.art,
    seed,
    palette: (rolls * 7) % PALETTES.length,
    face: rolledFaceOf(rolls),
  };
  return { ...withArt(studio, art), rolls, spoken: `${seed} appears` };
}

export function withUndo(studio: Studio): Studio {
  const art = studio.past.at(-1);
  if (!art) {
    return studio;
  }
  return {
    ...studio,
    art,
    tab: shownTabOf(art, studio.tab),
    past: studio.past.slice(0, -1),
    future: [...studio.future, studio.art],
    isTyping: false,
    spoken: 'Undone',
  };
}

export function withRedo(studio: Studio): Studio {
  const art = studio.future.at(-1);
  if (!art) {
    return studio;
  }
  return {
    ...studio,
    art,
    tab: shownTabOf(art, studio.tab),
    past: [...studio.past, studio.art],
    future: studio.future.slice(0, -1),
    isTyping: false,
    spoken: 'Done again',
  };
}

export function isKept(studio: Studio) {
  return studio.shelf.some((kept) => isSameArt(kept.art, studio.art));
}

export function withKept(studio: Studio): Studio {
  if (isKept(studio)) {
    return studio;
  }
  const kept = { id: studio.nextKeepsake, art: studio.art };
  const shelf = [kept, ...studio.shelf];
  return {
    ...studio,
    shelf: shelf.slice(0, SHELF_LIMIT),
    nextKeepsake: studio.nextKeepsake + 1,
    spoken: 'Kept on the shelf',
  };
}

export function withTaken(studio: Studio, kept: Keepsake) {
  return withArt(studio, kept.art);
}

export function withoutKept(studio: Studio, id: number): Studio {
  const shelf = studio.shelf.filter((kept) => kept.id !== id);
  return { ...studio, shelf, spoken: 'Removed from the shelf' };
}

export function fileNameOf(art: Art) {
  const name = art.seed.trim().toLowerCase();
  if (name === '') {
    return 'avatar.svg';
  }
  return `${name.replaceAll(' ', '-')}.svg`;
}

export function withKey(studio: Studio, key: string): Studio {
  switch (key) {
    case 'r':
    case 'R':
      return withRoll(studio);
    case 's':
    case 'S':
      return withKept(studio);
    case '[':
      return withTabMoved(studio, -1);
    case ']':
      return withTabMoved(studio, 1);
    default:
      return studio;
  }
}

export function keepLabelOf(hasKept: boolean) {
  if (hasKept) {
    return 'On the shelf';
  }
  return 'Keep this one';
}

export function greetingOf(seed: string) {
  const name = seed.trim();
  if (name === '') {
    return 'Hello';
  }
  return `Hello from ${name}`;
}

import { wordsOf } from '@/registry/ndeko/lib/words';

import { ALL_EMOJIS, CATEGORIES, type Emoji, type Section } from './emojis';

const PER_ROW = 8;

const CELL_PX = 36;

const HEADING_PX = 28;

export const VIEW_PX = 252;

export type Spot = {
  section: number;
  index: number;
};

export const FIRST_SPOT: Spot = { section: 0, index: 0 };

function matches(emoji: Emoji, words: readonly string[]) {
  return words.every((word) => {
    const isInName = emoji.name.includes(word);
    const isInWords = emoji.words?.includes(word);
    return isInName || isInWords;
  });
}

export function sectionsOf(
  query: string,
  recents: readonly Emoji[]
): readonly Section[] {
  const words = wordsOf(query.toLowerCase());
  if (words.length > 0) {
    const found = ALL_EMOJIS.filter((emoji) => matches(emoji, words));
    if (found.length === 0) {
      return [];
    }
    return [{ name: 'Results', emojis: found }];
  }
  if (recents.length === 0) {
    return CATEGORIES;
  }
  return [{ name: 'Recent', emojis: recents }, ...CATEGORIES];
}

export function topOf(sections: readonly Section[], index: number) {
  let top = 0;
  for (const section of sections.slice(0, index)) {
    const rows = Math.ceil(section.emojis.length / PER_ROW);
    top += HEADING_PX + rows * CELL_PX;
  }
  return top;
}

export function sectionAt(sections: readonly Section[], scrollTop: number) {
  const last = sections.findLastIndex(
    (_, index) => topOf(sections, index) <= scrollTop + 1
  );
  return Math.max(last, 0);
}

export function emojiAt(sections: readonly Section[], spot: Spot) {
  return sections[spot.section]?.emojis[spot.index];
}

function lastIndexOf(sections: readonly Section[], section: number) {
  return sections[section].emojis.length - 1;
}

function rowOf(index: number) {
  return Math.floor(index / PER_ROW);
}

function spotAbove(sections: readonly Section[], spot: Spot): Spot {
  if (spot.index >= PER_ROW) {
    return { ...spot, index: spot.index - PER_ROW };
  }
  if (spot.section === 0) {
    return spot;
  }
  const section = spot.section - 1;
  const last = lastIndexOf(sections, section);
  const lastRowStart = rowOf(last) * PER_ROW;
  const index = Math.min(lastRowStart + spot.index, last);
  return { section, index };
}

function spotBelow(sections: readonly Section[], spot: Spot): Spot {
  const last = lastIndexOf(sections, spot.section);
  const hasRowBelow = rowOf(spot.index) < rowOf(last);
  if (hasRowBelow) {
    const index = Math.min(spot.index + PER_ROW, last);
    return { ...spot, index };
  }
  const section = spot.section + 1;
  if (section === sections.length) {
    return spot;
  }
  const column = spot.index % PER_ROW;
  const index = Math.min(column, lastIndexOf(sections, section));
  return { section, index };
}

function spotBefore(sections: readonly Section[], spot: Spot): Spot {
  if (spot.index > 0) {
    return { ...spot, index: spot.index - 1 };
  }
  if (spot.section === 0) {
    return spot;
  }
  const section = spot.section - 1;
  return { section, index: lastIndexOf(sections, section) };
}

function spotAfter(sections: readonly Section[], spot: Spot): Spot {
  if (spot.index < lastIndexOf(sections, spot.section)) {
    return { ...spot, index: spot.index + 1 };
  }
  const section = spot.section + 1;
  if (section === sections.length) {
    return spot;
  }
  return { section, index: 0 };
}

export function movedSpot(
  sections: readonly Section[],
  spot: Spot,
  key: string
) {
  if (!emojiAt(sections, spot)) {
    return null;
  }
  switch (key) {
    case 'ArrowUp':
      return spotAbove(sections, spot);
    case 'ArrowDown':
      return spotBelow(sections, spot);
    case 'ArrowLeft':
      return spotBefore(sections, spot);
    case 'ArrowRight':
      return spotAfter(sections, spot);
    default:
      return null;
  }
}

export function scrollFor(
  sections: readonly Section[],
  spot: Spot,
  scrollTop: number
) {
  const rowOffset = rowOf(spot.index) * CELL_PX;
  const top = topOf(sections, spot.section) + rowOffset;
  if (top < scrollTop) {
    return top;
  }
  const bottom = top + HEADING_PX + CELL_PX;
  return Math.max(scrollTop, bottom - VIEW_PX);
}

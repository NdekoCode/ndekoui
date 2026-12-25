export type SourceState = 'ready' | 'reading' | 'failed';

export type Source = {
  id: number;
  name: string;
  kind: 'File' | 'Website';
  passages: number;
  age: string;
  state: SourceState;
  isUsed: boolean;
};

type Passage = {
  source: number;
  place: string;
  keywords: string[];
  text: string;
};

const PASSAGES: Passage[] = [
  {
    source: 0,
    place: 'Page 3',
    keywords: ['rent', 'bike', 'days', 'long', 'keep', 'longest'],
    text: 'A bike can be rented for up to 14 days.',
  },
  {
    source: 0,
    place: 'Page 4',
    keywords: ['late', 'return', 'fee', 'bike', 'cost'],
    text: 'A late return costs one more day for each day started.',
  },
  {
    source: 1,
    place: 'Deposit',
    keywords: ['deposit', 'card', 'back', 'cost', 'money'],
    text: 'The deposit is released two working days after the bike is back.',
  },
  {
    source: 1,
    place: 'Opening hours',
    keywords: ['open', 'hours', 'sunday', 'close', 'shop'],
    text: 'The shop opens from 9 to 18, and from 10 to 15 on Sunday.',
  },
  {
    source: 2,
    place: 'Row 12',
    keywords: ['price', 'cost', 'electric', 'day', 'bike'],
    text: 'Electric bike, one day: 38. City bike, one day: 19.',
  },
];

export const STARTING_SOURCES: Source[] = [
  {
    id: 0,
    name: 'rental-terms.pdf',
    kind: 'File',
    passages: 42,
    age: 'Read today',
    state: 'ready',
    isUsed: true,
  },
  {
    id: 1,
    name: 'help.fjordbikes.example',
    kind: 'Website',
    passages: 128,
    age: 'Read 3 days ago',
    state: 'ready',
    isUsed: true,
  },
  {
    id: 2,
    name: 'prices-summer.csv',
    kind: 'File',
    passages: 16,
    age: 'Read 2 weeks ago',
    state: 'ready',
    isUsed: true,
  },
  {
    id: 3,
    name: 'intranet.fjordbikes.example',
    kind: 'Website',
    passages: 0,
    age: 'Never read',
    state: 'failed',
    isUsed: false,
  },
];

export function newSource(id: number, name: string): Source {
  return {
    id,
    name,
    kind: 'Website',
    passages: 0,
    age: 'Never read',
    state: 'reading',
    isUsed: true,
  };
}

export function cleanAddress(text: string) {
  const trimmed = text.trim().toLowerCase();
  const bare = trimmed.replace(/^(https?:\/\/)+/, '');
  return bare.replace(/\/+$/, '');
}

export function problemWith(address: string, sources: Source[]) {
  if (address === '') {
    return 'Type an address first.';
  }
  const hasDot = address.includes('.');
  const hasSpace = address.includes(' ');
  if (!hasDot || hasSpace) {
    return 'This does not look like an address, for example help.shop.example.';
  }
  const isKnown = sources.some((source) => source.name === address);
  if (isKnown) {
    return 'This source is already in the list.';
  }
  return null;
}

function passagesAfterReading(source: Source) {
  if (source.passages === 0) {
    return 12 + source.name.length;
  }
  return source.passages;
}

export function finished(source: Source): Source {
  return {
    ...source,
    state: 'ready',
    age: 'Read just now',
    isUsed: true,
    passages: passagesAfterReading(source),
  };
}

function askedWordsOf(question: string) {
  const words = question.toLowerCase().split(/[^\p{Alphabetic}\p{Number}]+/u);
  return words.filter((word) => word.length > 2);
}

export type Finding = {
  key: string;
  text: string;
  sourceName: string;
  place: string;
  matches: number;
};

export function foundFor(question: string, sources: Source[]) {
  const words = askedWordsOf(question);
  const found: Finding[] = [];
  for (const passage of PASSAGES) {
    const matched = words.filter((word) => passage.keywords.includes(word));
    const source = sources.find((entry) => entry.id === passage.source);
    const isSearched = source?.isUsed && source.state === 'ready';
    if (isSearched && matched.length > 0) {
      found.push({
        key: `${source.id}-${passage.place}`,
        text: passage.text,
        sourceName: source.name,
        place: passage.place,
        matches: matched.length,
      });
    }
  }
  return found.sort((first, second) => second.matches - first.matches);
}

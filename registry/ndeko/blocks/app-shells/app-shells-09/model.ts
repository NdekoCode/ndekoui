import type { Dispatch, SetStateAction } from 'react';

import { ARTICLES, type Article } from './data';

export type Verdict = 'helpful' | 'unclear';

export type Reader = {
  index: number;
  query: string;
  read: readonly string[];
  verdicts: Partial<Record<string, Verdict>>;
  spoken: string;
};

export type ReaderProps = {
  reader: Reader;
  setReader: Dispatch<SetStateAction<Reader>>;
};

export const FIRST_READER: Reader = {
  index: 1,
  query: '',
  read: ['unbox'],
  verdicts: {},
  spoken: '',
};

export const THANKS: Record<Verdict, string> = {
  helpful: 'Thank you, noted',
  unclear: 'Thank you, we will rewrite this page',
};

export function articleOf(reader: Reader) {
  return ARTICLES[reader.index];
}

export function openArticle(reader: Reader, id: string): Reader {
  const index = ARTICLES.findIndex((article) => article.id === id);
  if (index === -1) {
    return reader;
  }
  return { ...reader, index };
}

function says(article: Article, wanted: string) {
  const isInTitle = article.title.toLowerCase().includes(wanted);
  const isInLead = article.lead.toLowerCase().includes(wanted);
  return isInTitle || isInLead;
}

export function matchesOf(reader: Reader) {
  const wanted = reader.query.trim().toLowerCase();
  return ARTICLES.filter((article) => says(article, wanted));
}

export function neighborOf(reader: Reader, step: -1 | 1): Article | undefined {
  return ARTICLES[reader.index + step];
}

export function isRead(reader: Reader, id: string) {
  return reader.read.includes(id);
}

export function toggleRead(reader: Reader): Reader {
  const { id } = articleOf(reader);
  if (isRead(reader, id)) {
    const read = reader.read.filter((candidate) => candidate !== id);
    return { ...reader, read, spoken: 'Marked as not read' };
  }
  return { ...reader, read: [...reader.read, id], spoken: 'Marked as read' };
}

export function progressTextOf(reader: Reader) {
  return `${reader.read.length} of ${ARTICLES.length} read`;
}

export function progressTransformOf(reader: Reader) {
  const share = reader.read.length / ARTICLES.length;
  return `scaleX(${share.toFixed(3)})`;
}

export function judge(reader: Reader, verdict: Verdict): Reader {
  const { id } = articleOf(reader);
  const verdicts = { ...reader.verdicts, [id]: verdict };
  return { ...reader, verdicts, spoken: THANKS[verdict] };
}

export function readLabelOf(isArticleRead: boolean) {
  if (isArticleRead) {
    return 'Read';
  }
  return 'Mark as read';
}

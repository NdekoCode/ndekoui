import type { Block } from './model';

export function countLabelOf(count: number, one: string, many: string) {
  if (count === 1) {
    return `1 ${one}`;
  }
  return `${count} ${many}`;
}

function wordsIn(text: string) {
  const parts = text.split(/\s+/);
  return parts.filter((part) => part !== '');
}

export function wordCountOf(blocks: readonly Block[]) {
  const words = blocks.flatMap((block) => wordsIn(block.text));
  return words.length;
}

export function plainTextOf(blocks: readonly Block[]) {
  const texts = blocks.map((block) => block.text);
  return texts.join('\n\n');
}

export function firstSentenceOf(text: string) {
  const end = text.indexOf('. ');
  if (end === -1) {
    return text;
  }
  return text.slice(0, end + 1);
}

export function titleFrom(prompt: string) {
  const words = wordsIn(prompt).slice(0, 5);
  return words.join(' ');
}

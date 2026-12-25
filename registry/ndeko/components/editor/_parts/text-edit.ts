export const BOLD = '**';

export const ITALIC = '_';

export const CODE = '`';

export type Marker = typeof BOLD | typeof ITALIC | typeof CODE;

export const MARKERS: readonly Marker[] = [BOLD, ITALIC, CODE];

export type TextRange = {
  start: number;
  end: number;
};

export type TextEdit = TextRange & {
  text: string;
};

export function isMarked(
  text: string,
  { start, end }: TextRange,
  marker: Marker
) {
  const opens = text.slice(0, start).endsWith(marker);
  const closes = text.slice(end).startsWith(marker);
  return opens && closes;
}

export function toggleMark(
  text: string,
  range: TextRange,
  marker: Marker
): TextEdit {
  const { start, end } = range;
  const size = marker.length;
  const chosen = text.slice(start, end);
  if (isMarked(text, range, marker)) {
    const head = text.slice(0, start - size);
    const tail = text.slice(end + size);
    return {
      text: `${head}${chosen}${tail}`,
      start: start - size,
      end: end - size,
    };
  }
  const head = text.slice(0, start);
  const tail = text.slice(end);
  return {
    text: `${head}${marker}${chosen}${marker}${tail}`,
    start: start + size,
    end: end + size,
  };
}

export function lineStartOf(text: string, caret: number) {
  const before = text.slice(0, caret);
  return before.lastIndexOf('\n') + 1;
}

export function rangeOf(field: HTMLTextAreaElement): TextRange {
  return { start: field.selectionStart, end: field.selectionEnd };
}

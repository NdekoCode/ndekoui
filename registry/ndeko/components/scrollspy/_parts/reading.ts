import type { Dispatch, SetStateAction } from 'react';

export const TOP_GAP = 20;

export type Reading = {
  /** The section at the top of the box. */
  index: number;
  /** How much of the box has been scrolled, from 0 to 1. */
  share: number;
};

export const FIRST_READING: Reading = { index: 0, share: 0 };

function shareOf(scrollTop: number, longest: number) {
  if (longest <= 0) {
    return 1;
  }
  const share = Math.max(scrollTop / longest, 0);
  return Math.min(share, 1);
}

export function readingOf(
  tops: readonly number[],
  scrollTop: number,
  longest: number
): Reading {
  const share = shareOf(scrollTop, longest);
  const isAtEnd = longest > 0 && scrollTop >= longest - 2;
  if (isAtEnd) {
    return { index: Math.max(tops.length - 1, 0), share };
  }
  const line = scrollTop + TOP_GAP + 4;
  const passed = tops.filter((top) => top <= line).length;
  return { index: Math.max(passed - 1, 0), share };
}

export function sectionIdOf(base: string, index: number) {
  return `${base}-section-${index}`;
}

function measuredOf(box: HTMLElement) {
  const frame = box.getBoundingClientRect().top;
  const marks = box.querySelectorAll('[data-section]');
  const tops = Array.from(marks, (mark) => {
    const section = mark.parentElement ?? mark;
    const top = section.getBoundingClientRect().top;
    return top - frame + box.scrollTop;
  });
  const longest = box.scrollHeight - box.clientHeight;
  return readingOf(tops, box.scrollTop, longest);
}

export function follow(
  box: HTMLElement,
  setReading: Dispatch<SetStateAction<Reading>>
) {
  const next = measuredOf(box);
  setReading((current) => {
    const isSameIndex = current.index === next.index;
    const isSameShare = current.share === next.share;
    if (isSameIndex && isSameShare) {
      return current;
    }
    return next;
  });
}

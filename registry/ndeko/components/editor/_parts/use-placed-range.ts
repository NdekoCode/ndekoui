'use client';

import { useLayoutEffect, useRef } from 'react';

import { type TextRange } from './text-edit';

// NOTE: every new `range` object focuses the field and selects that range, once the new text is in the page.
export function usePlacedRange(range: TextRange | null) {
  const field = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    if (!range) {
      return;
    }
    field.current?.focus();
    field.current?.setSelectionRange(range.start, range.end);
  }, [range]);

  return field;
}

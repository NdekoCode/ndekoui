'use client';

import { useRef, type CSSProperties } from 'react';

import { tileColourOf } from '@/app/_home/editor-grid';
import {
  TITLE_CHIP,
  TITLE_CHIP_ORB,
  useChipTurn,
} from '@/app/_site/title-chip';
import { WordRoll } from '@/components/core/word-roll';
import { cn } from '@/registry/ndeko/lib/utils';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { FEATURED_CLIENTS } from './clients';

const CLIENT_NAMES = FEATURED_CLIENTS.map((client) => client.name).join(', ');

function orbStyleOf(clientId: string) {
  return { '--orb': tileColourOf(clientId) } as CSSProperties;
}

/**
 * The editors that connect to the library, one at a time in a pill: the name rolls and the pill
 * eases to its width. It keeps a line of the title to itself, so a longer name never moves the text.
 */
export function EditorChip() {
  const ref = useRef<HTMLSpanElement>(null);
  const { index } = useChipTurn(ref, FEATURED_CLIENTS.length);
  const { id, name, Mark } = FEATURED_CLIENTS[index];

  return (
    <>
      <span className='sr-only'>{CLIENT_NAMES}</span>
      <span
        ref={ref}
        aria-hidden='true'
        className={cn(TITLE_CHIP, 'mt-[0.12em] flex w-fit')}
      >
        <StatusOrb
          key={id}
          tone='brand'
          glyph={<Mark className='text-white' />}
          style={orbStyleOf(id)}
          className={TITLE_CHIP_ORB}
        />
        <WordRoll text={name} />
      </span>
    </>
  );
}

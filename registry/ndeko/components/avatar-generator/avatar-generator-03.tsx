'use client';

import { useState } from 'react';

import { RefreshCwIcon, UsersIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import {
  AvatarArt,
  PALETTES,
  paletteIndexOf,
  type ArtOptions,
  type ArtStyle,
} from '@/registry/ndeko/ui/avatar-art';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { CARD, ENTER } from './_parts/art-option';

const FIRST_NAMES = `Mira Solberg
Ilan Brandt
Noor Haddad
Oskar Lindqvist
Tomasa Reyes
Wen Zhao
Aurelio Conti
Saoirse Byrne`;

const MOST_FACES = 24;

const STACKED = 5;

const STYLES: Segment<ArtStyle>[] = [
  { value: 'face', label: 'Face' },
  { value: 'critter', label: 'Critter' },
  { value: 'initials', label: 'Initials' },
  { value: 'rings', label: 'Rings' },
];

function writtenLinesOf(text: string) {
  const lines = text.split('\n').map((line) => line.trim());
  return lines.filter((line) => line !== '');
}

function namesOf(text: string) {
  const names = new Set(writtenLinesOf(text));
  return [...names].slice(0, MOST_FACES);
}

function artOf(name: string, style: ArtStyle, round: number): ArtOptions {
  if (style === 'initials') {
    const base = paletteIndexOf({ seed: name });
    const palette = (base + round) % PALETTES.length;
    return { seed: name, style, palette };
  }
  if (round === 0) {
    return { seed: name, style };
  }
  return { seed: `${name} ${round}`, style };
}

function summaryOf(text: string) {
  const shown = namesOf(text).length;
  const skipped = writtenLinesOf(text).length - shown;
  const people = countOf(shown, 'person', 'people');
  if (skipped === 0) {
    return people;
  }
  const lines = countOf(skipped, 'line');
  return `${people}, ${lines} left out`;
}

function restTextOf(hidden: number) {
  if (hidden > 0) {
    return `and ${hidden} more`;
  }
  return 'The whole team';
}

export default function AvatarGenerator03() {
  const [text, setText] = useState(FIRST_NAMES);
  const [style, setStyle] = useState<ArtStyle>('face');
  const [redrawn, setRedrawn] = useState<string[]>([]);
  const names = namesOf(text);
  const isEmpty = names.length === 0;

  function drawnFor(name: string) {
    const round = redrawn.filter((kept) => kept === name).length;
    return artOf(name, style, round);
  }

  return (
    <section
      aria-label='Team avatars'
      className={cn(
        CARD,
        'grid w-full max-w-3xl gap-1.5 p-1.5 md:grid-cols-[15rem_1fr]'
      )}
    >
      <div className='bg-foreground/[0.03] flex flex-col gap-2 rounded-lg p-3'>
        <h3 className='text-sm font-medium'>Team</h3>
        <Textarea
          className='min-h-44 flex-1 text-[13px]'
          aria-label='Names, one per line'
          placeholder='One name per line'
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <p role='status' className='text-muted-foreground text-xs tabular-nums'>
          {summaryOf(text)}
        </p>
      </div>
      <div className='flex min-w-0 flex-col gap-4 p-2.5'>
        <Segments
          className='max-w-full overflow-x-auto'
          label='Style of the set'
          value={style}
          segments={STYLES}
          onValueChange={setStyle}
        />
        {isEmpty && (
          <div className='text-muted-foreground flex flex-1 flex-col items-center justify-center gap-2 py-12 text-[13px]'>
            <UsersIcon className='size-5' />
            Write a name to draw the first avatar.
          </div>
        )}
        <ul className='grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4'>
          {names.map((name) => (
            <li
              key={name}
              className={cn(
                'group relative flex min-w-0 flex-col items-center gap-1.5',
                ENTER
              )}
            >
              <AvatarArt options={drawnFor(name)} className='size-14' />
              <span className='max-w-full truncate text-xs' title={name}>
                {name}
              </span>
              <Button
                variant='outline'
                size='icon-sm'
                className='absolute top-9 left-1/2 ml-2 size-6 rounded-full opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100'
                aria-label={`Draw another one for ${name}`}
                onClick={() => setRedrawn([...redrawn, name])}
              >
                <RefreshCwIcon className='size-3' />
              </Button>
            </li>
          ))}
        </ul>
        {!isEmpty && (
          <div className='border-foreground/10 mt-auto flex items-center gap-3 border-t pt-3'>
            <div className='flex -space-x-2'>
              {names.slice(0, STACKED).map((name) => (
                <AvatarArt
                  key={name}
                  options={drawnFor(name)}
                  className='ring-card size-8 ring-2'
                />
              ))}
            </div>
            <span className='text-muted-foreground text-xs tabular-nums'>
              {restTextOf(names.length - STACKED)}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

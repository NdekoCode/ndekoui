'use client';

import { useState } from 'react';

import { PinIcon, PinOffIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { CARD, ENTER, NOTES, type Note } from './_parts/library';

const MOST_PINS = 3;

const GRID = 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3';

const HEADING = 'text-muted-foreground flex items-center gap-2 text-xs';

const EMPTY =
  'text-muted-foreground flex min-h-24 items-center justify-center rounded-xl border border-dashed border-foreground/15 px-6 text-center text-[13px] text-pretty';

const PIN = 'text-muted-foreground -mt-1 -mr-1.5 aria-pressed:text-primary-ink';

const FIRST_PINNED = NOTES.filter((note) =>
  ['harvest', 'budget'].includes(note.id)
);

function pinLabelOf(isPinned: boolean, title: string) {
  if (isPinned) {
    return `Unpin ${title}`;
  }
  return `Pin ${title}`;
}

type NoteCardProps = {
  note: Note;
  isPinned: boolean;
  isBlocked?: boolean;
  onToggle: () => void;
};

function NoteCard({ note, isPinned, isBlocked, onToggle }: NoteCardProps) {
  return (
    <li className={cn(CARD, ENTER, 'flex h-36 flex-col gap-2 p-4')}>
      <div className='flex items-start justify-between gap-2'>
        <h4 className='min-w-0 truncate text-sm font-medium'>{note.title}</h4>
        <Button
          variant='ghost'
          size='icon-sm'
          className={PIN}
          disabled={isBlocked}
          aria-pressed={isPinned}
          aria-label={pinLabelOf(isPinned, note.title)}
          onClick={onToggle}
        >
          {isPinned && <PinOffIcon />}
          {!isPinned && <PinIcon />}
        </Button>
      </div>
      <p className='text-muted-foreground line-clamp-3 text-[13px]'>
        {note.body}
      </p>
      <p className='text-muted-foreground mt-auto text-xs tabular-nums'>
        {note.edited}
      </p>
    </li>
  );
}

export default function Notes07() {
  const [pinned, setPinned] = useState(FIRST_PINNED);
  const [message, setMessage] = useState('');
  const others = NOTES.filter((note) => !pinned.includes(note));
  const isFull = pinned.length >= MOST_PINS;

  function unpin(note: Note) {
    setPinned(pinned.filter((kept) => kept !== note));
    setMessage(`${note.title} is no longer pinned`);
  }

  function pin(note: Note) {
    setPinned([...pinned, note]);
    setMessage(`${note.title} is pinned`);
  }

  return (
    <section
      aria-label='Pinned notes'
      className='flex w-full max-w-4xl flex-col gap-6'
    >
      <div className='flex flex-col gap-3'>
        <h3 className={HEADING}>
          <PinIcon className='size-3.5' />
          Pinned
          <span className='tabular-nums'>
            {pinned.length} of {MOST_PINS}
          </span>
        </h3>
        {pinned.length === 0 && (
          <p className={EMPTY}>Pin a note to keep it at the top.</p>
        )}
        <ul className={GRID}>
          {pinned.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              isPinned
              onToggle={() => unpin(note)}
            />
          ))}
        </ul>
      </div>
      <div className='flex flex-col gap-3'>
        <h3 className={HEADING}>Other notes</h3>
        <ul className={GRID}>
          {others.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              isPinned={false}
              isBlocked={isFull}
              onToggle={() => pin(note)}
            />
          ))}
        </ul>
      </div>
      {isFull && (
        <p className='text-muted-foreground text-xs'>
          Three notes are pinned. Unpin one to pin another.
        </p>
      )}
      <LiveRegion message={message} />
    </section>
  );
}

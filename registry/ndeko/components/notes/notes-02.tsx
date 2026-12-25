'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import {
  GripVerticalIcon,
  PlusIcon,
  StickyNoteIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';

import { CARD } from './_parts/library';

const NOTE_SIZE = 152;

const KEY_STEP = 16;

const MOST_NOTES = 12;

const BOARD =
  'bg-foreground/[0.03] relative h-[27rem] w-full overflow-hidden rounded-lg';

const NOTE =
  'absolute top-0 left-0 flex size-38 flex-col rounded-lg hairline-ring ring-[color-mix(in_oklab,var(--tone)_35%,var(--border))] bg-[color-mix(in_oklab,var(--tone)_14%,var(--card))] shadow-[0_1px_2px_rgb(0_0_0/0.06)] transition-[scale,box-shadow,opacity,background-color] duration-150 ease-(--ease-out-strong) starting:scale-95 starting:opacity-0 data-held:scale-[1.03] data-held:shadow-lg data-held:shadow-black/10 motion-reduce:transition-opacity motion-reduce:data-held:scale-100';

const GRIP =
  'text-foreground/50 flex h-7 flex-1 cursor-grab touch-none items-center rounded-md px-1 outline-none select-none active:cursor-grabbing focus-visible:ring-[3px] focus-visible:ring-ring/30 [&_svg]:pointer-events-none [&_svg]:size-3.5';

const TEXT =
  'text-foreground min-h-0 flex-1 resize-none bg-transparent px-3 text-[13px] leading-5 outline-none placeholder:text-foreground/45';

const TONE =
  'size-4 cursor-pointer rounded-full bg-(--tone) outline-none hairline-ring ring-foreground/15 transition-[scale] duration-150 active:scale-90 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-foreground/60';

const REMOVE = 'text-foreground/50 hover:text-foreground size-6';

const TONES = [
  { name: 'Indigo', color: 'var(--series-1)' },
  { name: 'Orange', color: 'var(--series-2)' },
  { name: 'Purple', color: 'var(--series-3)' },
  { name: 'Green', color: 'var(--series-4)' },
  { name: 'Pink', color: 'var(--series-5)' },
];

type Place = {
  x: number;
  y: number;
};

type StickyNote = {
  id: number;
  text: string;
  tone: number;
  place: Place;
  layer: number;
};

type Hold = {
  id: number;
  pointer: Place;
  place: Place;
};

const FIRST_NOTES: readonly StickyNote[] = [
  {
    id: 1,
    text: 'Ask the venue about chairs',
    tone: 1,
    place: { x: 12, y: 28 },
    layer: 1,
  },
  {
    id: 2,
    text: 'Name badges: first names only, large type',
    tone: 3,
    place: { x: 208, y: 44 },
    layer: 2,
  },
  {
    id: 3,
    text: 'Two short talks, then the workshop',
    tone: 0,
    place: { x: 408, y: 232 },
    layer: 3,
  },
  {
    id: 4,
    text: 'Coffee at 10:40, not 11:00',
    tone: 4,
    place: { x: 16, y: 236 },
    layer: 4,
  },
];

const MOVES_BY_KEY: Record<string, Place> = {
  ArrowLeft: { x: -KEY_STEP, y: 0 },
  ArrowRight: { x: KEY_STEP, y: 0 },
  ArrowUp: { x: 0, y: -KEY_STEP },
  ArrowDown: { x: 0, y: KEY_STEP },
};

type Size = {
  width: number;
  height: number;
};

function useSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState<Size | null>(null);

  useEffect(() => {
    if (!ref.current) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      setSize(entry.contentRect);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}

function movedPlace(place: Place, by: Place): Place {
  return { x: place.x + by.x, y: place.y + by.y };
}

function placeInside(place: Place, size: Size | null): Place {
  if (!size) {
    return place;
  }
  const right = Math.max(size.width - NOTE_SIZE, 0);
  const bottom = Math.max(size.height - NOTE_SIZE, 0);
  return {
    x: Math.min(Math.max(place.x, 0), right),
    y: Math.min(Math.max(place.y, 0), bottom),
  };
}

function toneStyleOf(tone: number) {
  return { '--tone': TONES[tone].color } as React.CSSProperties;
}

type NoteCardProps = {
  note: StickyNote;
  place: Place;
  isHeld: boolean;
  onGrab: (event: React.PointerEvent) => void;
  onFollow: (event: React.PointerEvent) => void;
  onRelease: () => void;
  onNudge: (by: Place) => void;
  onChange: (change: Partial<StickyNote>) => void;
  onRemove: () => void;
};

function NoteCard({
  note,
  place,
  isHeld,
  onGrab,
  onFollow,
  onRelease,
  onNudge,
  onChange,
  onRemove,
}: NoteCardProps) {
  const style = {
    ...toneStyleOf(note.tone),
    translate: `${place.x}px ${place.y}px`,
    zIndex: note.layer,
  };

  function pressKey(event: React.KeyboardEvent) {
    const by = MOVES_BY_KEY[event.key];
    if (!by) {
      return;
    }
    event.preventDefault();
    onNudge(by);
  }

  return (
    <article className={NOTE} style={style} data-held={isHeld || undefined}>
      <div className='flex items-center gap-1 p-1'>
        <div
          data-note-grip='true'
          role='button'
          tabIndex={0}
          aria-label='Move the note, arrow keys work too'
          className={GRIP}
          onPointerDown={onGrab}
          onPointerMove={onFollow}
          onPointerUp={onRelease}
          onPointerCancel={onRelease}
          onKeyDown={pressKey}
        >
          <GripVerticalIcon />
        </div>
        <Button
          variant='ghost'
          size='icon-sm'
          className={REMOVE}
          aria-label='Remove the note'
          onClick={onRemove}
        >
          <XIcon />
        </Button>
      </div>
      <textarea
        className={TEXT}
        aria-label='Note text'
        placeholder='Write a note'
        value={note.text}
        onChange={(event) => onChange({ text: event.target.value })}
      />
      <div
        role='group'
        aria-label='Note color'
        className='flex gap-1.5 px-3 py-2'
      >
        {TONES.map((tone, index) => (
          <button
            key={tone.name}
            type='button'
            aria-pressed={index === note.tone}
            aria-label={tone.name}
            className={TONE}
            style={toneStyleOf(index)}
            onClick={() => onChange({ tone: index })}
          />
        ))}
      </div>
    </article>
  );
}

export default function Notes02() {
  const board = useRef<HTMLDivElement>(null);
  const size = useSize(board);
  const [notes, setNotes] = useState(FIRST_NOTES);
  const [hold, setHold] = useState<Hold | null>(null);
  const [nextNumber, setNextNumber] = useState(FIRST_NOTES.length + 1);

  function change(id: number, changes: Partial<StickyNote>) {
    setNotes((current) =>
      current.map((note) => {
        if (note.id !== id) {
          return note;
        }
        return { ...note, ...changes };
      })
    );
  }

  function grab(event: React.PointerEvent, id: number, place: Place) {
    if (event.button !== 0) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    const pointer = { x: event.clientX, y: event.clientY };
    setHold({ id, pointer, place });
    change(id, { layer: nextNumber });
    setNextNumber(nextNumber + 1);
  }

  function follow(event: React.PointerEvent) {
    if (!hold) {
      return;
    }
    const by = {
      x: event.clientX - hold.pointer.x,
      y: event.clientY - hold.pointer.y,
    };
    const place = movedPlace(hold.place, by);
    change(hold.id, { place: placeInside(place, size) });
  }

  function remove(note: StickyNote) {
    setNotes((current) => current.filter((kept) => kept.id !== note.id));
    toast('Note removed', {
      action: {
        label: 'Undo',
        onClick: () => setNotes((current) => [...current, note]),
      },
    });
  }

  function add() {
    const step = (nextNumber % 6) * 28;
    const note: StickyNote = {
      id: nextNumber,
      text: '',
      tone: nextNumber % TONES.length,
      place: { x: 40 + step, y: 40 + step },
      layer: nextNumber,
    };
    setNotes([...notes, note]);
    setNextNumber(nextNumber + 1);
  }

  return (
    <section
      aria-label='Sticky notes'
      className={cn(CARD, 'w-full max-w-3xl p-2')}
    >
      <header className='flex items-center gap-2 px-2 pt-1 pb-3'>
        <h3 className='text-sm font-medium'>Open day</h3>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {countOf(notes.length, 'note')}
        </span>
        <Button
          size='sm'
          className='ml-auto'
          disabled={notes.length >= MOST_NOTES}
          onClick={add}
        >
          <PlusIcon />
          Add a note
        </Button>
      </header>
      <div ref={board} className={BOARD}>
        {notes.length === 0 && (
          <div className='text-muted-foreground absolute inset-0 flex flex-col items-center justify-center gap-2 text-[13px]'>
            <StickyNoteIcon className='size-5' />
            The board is empty. Add the first note.
          </div>
        )}
        {notes.map((note) => {
          const place = placeInside(note.place, size);
          return (
            <NoteCard
              key={note.id}
              note={note}
              place={place}
              isHeld={hold?.id === note.id}
              onGrab={(event) => grab(event, note.id, place)}
              onFollow={follow}
              onRelease={() => setHold(null)}
              onNudge={(by) => {
                const next = placeInside(movedPlace(place, by), size);
                change(note.id, { place: next });
              }}
              onChange={(changes) => change(note.id, changes)}
              onRemove={() => remove(note)}
            />
          );
        })}
      </div>
    </section>
  );
}

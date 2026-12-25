'use client';

import { useRef, useState } from 'react';

import {
  ArrowDownIcon,
  CheckIcon,
  PencilIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Progress } from '@/registry/ndeko/ui/progress';
import {
  SignatureInk,
  SignaturePad,
  type Stroke,
} from '@/registry/ndeko/ui/signature-pad';

import { CARD, ENTER, isSigned } from './_parts/ink';

const PLACE =
  'focus-visible:ring-ring/50 flex h-11 w-20 shrink-0 cursor-pointer items-center justify-center rounded-md border text-xs outline-none transition-[background-color,border-color,scale] duration-150 focus-visible:ring-[3px] active:scale-[0.97] motion-reduce:active:scale-100';

const PLACE_EMPTY =
  'border-dashed border-primary/50 text-primary-ink hover:bg-primary/5 font-medium';

const PLACE_DONE =
  'border-transparent bg-foreground/[0.04] hover:bg-foreground/[0.07]';

const PLACES = [
  {
    title: 'Opening hours',
    text: 'The studio is open to members from 8:00 to 22:00, every day except the first Monday of the month.',
  },
  {
    title: 'Kiln',
    text: 'Only people who followed the kiln session may start it. Write the temperature in the book.',
  },
  {
    title: 'Materials',
    text: 'Clay and glazes are counted by weight and paid at the end of the month.',
  },
  {
    title: 'Leaving',
    text: 'A month of notice is enough. Shelves are emptied within two weeks.',
  },
];

const FIRST_PLACED = [true, false, false, false];

const NONE_PLACED = [false, false, false, false];

const SAMPLE_INITIALS: Stroke[] = [
  [
    { x: 360, y: 290 },
    { x: 380, y: 170 },
    { x: 396, y: 110 },
    { x: 412, y: 180 },
    { x: 436, y: 250 },
    { x: 462, y: 180 },
    { x: 484, y: 112 },
    { x: 494, y: 190 },
    { x: 506, y: 292 },
  ],
  [
    { x: 628, y: 142 },
    { x: 596, y: 110 },
    { x: 560, y: 134 },
    { x: 572, y: 182 },
    { x: 616, y: 214 },
    { x: 622, y: 264 },
    { x: 580, y: 294 },
    { x: 538, y: 270 },
  ],
];

function placeClassOf(isPlaced: boolean) {
  if (isPlaced) {
    return cn(PLACE, PLACE_DONE);
  }
  return cn(PLACE, PLACE_EMPTY);
}

function placeLabelOf(isPlaced: boolean, title: string) {
  if (isPlaced) {
    return `Remove your initials from ${title}`;
  }
  return `Initial ${title}`;
}

type PlaceActionProps = {
  isDone: boolean;
  isComplete: boolean;
  onRestart: () => void;
  onFinish: () => void;
  onNext: () => void;
};

function PlaceAction({
  isDone,
  isComplete,
  onRestart,
  onFinish,
  onNext,
}: PlaceActionProps) {
  if (isDone) {
    return (
      <Button variant='ghost' size='sm' onClick={onRestart}>
        <CheckIcon className='text-success-foreground' />
        Done, start again
      </Button>
    );
  }
  if (isComplete) {
    return (
      <Button size='sm' onClick={onFinish}>
        Finish
      </Button>
    );
  }
  return (
    <Button variant='outline' size='sm' onClick={onNext}>
      <ArrowDownIcon />
      Next place
    </Button>
  );
}

export default function Signature04() {
  const listRef = useRef<HTMLOListElement>(null);
  const [initials, setInitials] = useState(SAMPLE_INITIALS);
  const [isEditing, setIsEditing] = useState(false);
  const [placed, setPlaced] = useState(FIRST_PLACED);
  const [isDone, setIsDone] = useState(false);
  const count = placed.filter(Boolean).length;
  const isComplete = count === PLACES.length;
  const hasInitials = isSigned(initials);

  function focusNextOpen(places: boolean[]) {
    const index = places.indexOf(false);
    const buttons = listRef.current?.querySelectorAll('button');
    const button = buttons?.item(index);
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: 'nearest' });
  }

  function toggle(index: number) {
    const isPlaced = !placed[index];
    const next = placed.with(index, isPlaced);
    setPlaced(next);
    if (isPlaced) {
      focusNextOpen(next);
    }
  }

  function restart() {
    setPlaced(NONE_PLACED);
    setIsDone(false);
  }

  return (
    <section
      aria-label='Initials on every part'
      className={cn(CARD, 'flex w-full max-w-lg flex-col gap-4 p-4')}
    >
      <div className='flex items-center gap-3'>
        <div className='bg-foreground/[0.03] flex h-14 w-28 shrink-0 items-center justify-center rounded-lg p-1'>
          <SignatureInk strokes={initials} className='h-full w-auto' />
        </div>
        <div className='flex min-w-0 flex-1 flex-col'>
          <h3 className='truncate text-sm font-medium'>Studio rules</h3>
          <p className='text-muted-foreground text-xs'>
            Press each box to place your initials.
          </p>
        </div>
        <Button
          variant='ghost'
          size='sm'
          disabled={isDone}
          aria-expanded={isEditing}
          onClick={() => setIsEditing(!isEditing)}
        >
          <PencilIcon />
          Change
        </Button>
      </div>
      {isEditing && (
        <div className={cn(ENTER, 'flex flex-col gap-2')}>
          <SignaturePad
            label='Initials'
            hint='Draw your initials'
            strokes={initials}
            onStrokesChange={setInitials}
          />
          <Button
            size='sm'
            className='self-end'
            disabled={!hasInitials}
            onClick={() => setIsEditing(false)}
          >
            Use these initials
          </Button>
        </div>
      )}
      <ol ref={listRef} className='divide-foreground/8 flex flex-col divide-y'>
        {PLACES.map(({ title, text }, index) => {
          const isPlaced = placed[index];
          return (
            <li key={title} className='flex items-center gap-4 py-3'>
              <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                <span className='text-[13px] font-medium'>{title}</span>
                <span className='text-muted-foreground text-xs leading-5'>
                  {text}
                </span>
              </div>
              <button
                type='button'
                className={placeClassOf(isPlaced)}
                aria-label={placeLabelOf(isPlaced, title)}
                aria-pressed={isPlaced}
                disabled={isDone || !hasInitials}
                onClick={() => toggle(index)}
              >
                {isPlaced ? (
                  <span
                    className={cn(
                      'flex h-full items-center justify-center',
                      ENTER
                    )}
                  >
                    <SignatureInk
                      strokes={initials}
                      className='h-full w-auto'
                    />
                  </span>
                ) : (
                  'Initial'
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <div className='flex items-center gap-3'>
        <Progress
          className='flex-1'
          value={count}
          max={PLACES.length}
          aria-label='Places initialled'
        />
        <span
          role='status'
          className='text-muted-foreground text-xs tabular-nums'
        >
          {count} of {PLACES.length}
        </span>
        <PlaceAction
          isDone={isDone}
          isComplete={isComplete}
          onRestart={restart}
          onFinish={() => setIsDone(true)}
          onNext={() => focusNextOpen(placed)}
        />
      </div>
    </section>
  );
}

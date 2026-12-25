'use client';

import { useState } from 'react';

import { CheckIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  SignatureInk,
  SignaturePad,
  type Stroke,
} from '@/registry/ndeko/ui/signature-pad';

import { CARD, ENTER, isSigned } from './_parts/ink';

const HAND =
  'hairline-ring ring-border hover:bg-foreground/[0.02] focus-visible:ring-ring/40 flex h-16 cursor-pointer items-center justify-center overflow-hidden rounded-lg px-4 text-3xl outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-[3px] aria-pressed:ring-2 aria-pressed:ring-primary';

type Hand = {
  name: string;
  style: React.CSSProperties;
};

const HANDS: Hand[] = [
  {
    name: 'Round',
    style: {
      fontFamily: "'Snell Roundhand','Segoe Script','Brush Script MT',cursive",
    },
  },
  {
    name: 'Quick',
    style: {
      fontFamily: "'Bradley Hand','Segoe Print','Comic Sans MS',cursive",
      fontStyle: 'italic',
    },
  },
  {
    name: 'Classic',
    style: {
      fontFamily: "'Savoye LET','Palatino Linotype',Palatino,Georgia,serif",
      fontStyle: 'italic',
    },
  },
];

type Way = 'type' | 'draw';

const WAYS: Segment<Way>[] = [
  { value: 'type', label: 'Type it' },
  { value: 'draw', label: 'Draw it' },
];

export default function Signature02() {
  const [way, setWay] = useState<Way>('type');
  const [name, setName] = useState('Saoirse Byrne');
  const [hand, setHand] = useState(HANDS[0]);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [hasAgreed, setHasAgreed] = useState(false);
  const [isAdopted, setIsAdopted] = useState(false);
  const isTyped = way === 'type';
  const typedName = name.trim();
  const shownName = typedName || 'Your name';
  const hasTypedName = isTyped && typedName !== '';
  const hasDrawnName = !isTyped && isSigned(strokes);
  const isReady = hasTypedName || hasDrawnName;
  const canAdopt = isReady && hasAgreed;

  if (isAdopted) {
    return (
      <section
        key='adopted'
        aria-label='Adopted signature'
        className={cn(
          CARD,
          ENTER,
          'flex w-full max-w-md min-w-0 flex-col gap-4 p-5'
        )}
      >
        <div
          role='status'
          className='flex items-center gap-2 text-sm font-medium'
        >
          <CheckIcon className='text-success-foreground size-4' />
          This is now your signature
        </div>
        <div className='border-foreground/20 flex h-28 items-end justify-center overflow-hidden border-b pb-2'>
          {isTyped ? (
            <span
              className='truncate text-4xl leading-relaxed'
              style={hand.style}
            >
              {shownName}
            </span>
          ) : (
            <SignatureInk strokes={strokes} className='h-full w-auto' />
          )}
        </div>
        <Button
          variant='outline'
          className='self-end'
          onClick={() => setIsAdopted(false)}
        >
          Make another
        </Button>
      </section>
    );
  }

  return (
    <section
      key='make'
      aria-label='Make a signature'
      className={cn(CARD, 'flex w-full max-w-md min-w-0 flex-col gap-4 p-5')}
    >
      <div className='flex items-center justify-between gap-3'>
        <h3 className='text-sm font-medium'>Make a signature</h3>
        <Segments
          label='Way to sign'
          value={way}
          segments={WAYS}
          onValueChange={setWay}
        />
      </div>
      {isTyped ? (
        <div key='type' className={cn(ENTER, 'flex min-h-64 flex-col gap-3')}>
          <Input
            aria-label='Full name'
            placeholder='Full name'
            value={name}
            onValueChange={setName}
          />
          <div
            role='group'
            aria-label='Handwriting'
            className='flex flex-col gap-2'
          >
            {HANDS.map((choice) => (
              <button
                key={choice.name}
                type='button'
                aria-pressed={choice === hand}
                aria-label={`${choice.name} handwriting`}
                className={HAND}
                style={choice.style}
                onClick={() => setHand(choice)}
              >
                <span className='truncate leading-relaxed'>{shownName}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          key='draw'
          className={cn(ENTER, 'flex min-h-64 flex-col justify-center')}
        >
          <SignaturePad strokes={strokes} onStrokesChange={setStrokes} />
        </div>
      )}
      <label className='flex cursor-pointer items-start gap-2.5 text-xs text-pretty'>
        <Checkbox
          className='mt-px'
          checked={hasAgreed}
          onCheckedChange={setHasAgreed}
        />
        I agree that this signature stands for my handwritten one.
      </label>
      <Button
        className='w-full'
        disabled={!canAdopt}
        onClick={() => setIsAdopted(true)}
      >
        Adopt this signature
      </Button>
    </section>
  );
}

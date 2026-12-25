'use client';

import { useState } from 'react';

import { EraserIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Label } from '@/registry/ndeko/ui/label';
import { Switch } from '@/registry/ndeko/ui/switch';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { HINT, Meter, PanelCard, WELL } from './_parts/panel';

const WINDOW = 400;

const PRICE_PER_MILLION = 3;

const START_TEXT =
  'Summarise the maintenance log for bay 12.\nKeep the temperatures, drop the greetings, and flag anything above 80.5 degrees.';

const TOKEN =
  'rounded-[3px] whitespace-pre-wrap transition-[background-color,box-shadow] duration-150';

const TOKENS =
  'focus-visible:ring-ring/40 max-h-56 overflow-y-auto rounded-md p-1 text-[13px] leading-7 break-words outline-none focus-visible:ring-2';

const TINTS = [
  'color-mix(in oklab, var(--series-1) 24%, transparent)',
  'color-mix(in oklab, var(--series-2) 24%, transparent)',
  'color-mix(in oklab, var(--series-3) 24%, transparent)',
  'color-mix(in oklab, var(--series-4) 24%, transparent)',
  'color-mix(in oklab, var(--series-5) 24%, transparent)',
];

const MOVING_KEYS = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];

type Kind = 'word' | 'number' | 'mark' | 'space';

const LONGEST: Record<Kind, number> = { word: 5, number: 3, mark: 1, space: 1 };

function kindOf(letter: string): Kind {
  if (/\p{Alphabetic}/u.test(letter)) {
    return 'word';
  }
  if (/[0-9]/.test(letter)) {
    return 'number';
  }
  if (/\s/.test(letter)) {
    return 'space';
  }
  return 'mark';
}

function piecesOf(text: string) {
  const pieces: string[] = [];
  let length = 0;
  let previous: Kind | null = null;
  for (const letter of text) {
    const kind = kindOf(letter);
    const last = pieces.length - 1;
    const joinsSpace = pieces[last] === ' ' && kind === 'word';
    const hasRoom = length < LONGEST[kind];
    const continues = kind === previous && hasRoom;
    previous = kind;
    if (joinsSpace) {
      pieces[last] += letter;
      length = 1;
      continue;
    }
    if (continues) {
      pieces[last] += letter;
      length += 1;
      continue;
    }
    pieces.push(letter);
    length = 1;
  }
  return pieces;
}

function numberOf(piece: string) {
  let value = 7;
  for (const byte of new TextEncoder().encode(piece)) {
    value = Math.imul(value, 31) + byte;
  }
  const positive = value >>> 0;
  return positive % 50_000;
}

function tintOf(index: number, isTinted: boolean) {
  if (!isTinted) {
    return undefined;
  }
  return { backgroundColor: TINTS[index % TINTS.length] };
}

function pickedAfter(key: string, picked: number | null, count: number) {
  if (count === 0) {
    return null;
  }
  const last = count - 1;
  const next = (picked ?? -1) + 1;
  const before = Math.max((picked ?? 0) - 1, 0);
  const isUnpicked = picked === null;
  if (key === 'ArrowLeft' && isUnpicked) {
    return null;
  }
  switch (key) {
    case 'ArrowRight':
      return Math.min(next, last);
    case 'ArrowLeft':
      return before;
    case 'Home':
      return 0;
    case 'End':
      return last;
    case 'Escape':
      return null;
    default:
      return picked;
  }
}

function detailOf(piece: string | undefined) {
  if (piece === undefined) {
    return 'Point at a token, or use the arrow keys, to read its number.';
  }
  const withBreaks = piece.replaceAll('\n', 'line break');
  const shown = withBreaks.replaceAll(' ', '\u00b7');
  const letters = countOf(Array.from(piece).length, 'letter');
  return `"${shown}" is number ${numberOf(piece)}, ${letters}`;
}

function costOf(tokens: number) {
  const cost = (tokens * PRICE_PER_MILLION) / 1_000_000;
  return `$${cost.toFixed(6)}`;
}

function windowLineOf(tokens: number) {
  if (tokens > WINDOW) {
    const extra = countOf(tokens - WINDOW, 'token');
    return `${extra} over the limit of ${WINDOW}`;
  }
  return `${WINDOW - tokens} left of ${WINDOW}`;
}

function windowClassOf(tokens: number) {
  if (tokens > WINDOW) {
    return 'text-destructive-ink text-xs tabular-nums';
  }
  return 'text-muted-foreground text-xs tabular-nums';
}

export default function AiStudio12() {
  const [text, setText] = useState(START_TEXT);
  const [isTinted, setIsTinted] = useState(true);
  const [picked, setPicked] = useState<number | null>(null);
  const pieces = piecesOf(text);
  const pickedPiece = pieces.find((_, index) => index === picked);
  const tokens = pieces.length;
  const letters = Array.from(text).length;
  const share = Math.min(tokens / WINDOW, 1);

  function changeText(next: string) {
    setText(next);
    setPicked(null);
  }

  function press(event: React.KeyboardEvent) {
    if (MOVING_KEYS.includes(event.key)) {
      event.preventDefault();
    }
    setPicked(pickedAfter(event.key, picked, tokens));
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='Token counter'
      hint='How a model cuts your text into pieces.'
      note='Approximate cut, illustrative numbers and price. Each model has its own.'
      action={
        <Button
          variant='ghost'
          disabled={tokens === 0}
          onClick={() => changeText('')}
        >
          <EraserIcon />
          Clear text
        </Button>
      }
    >
      <Textarea
        value={text}
        className='min-h-24'
        aria-label='Text to count'
        placeholder='Type or paste a text'
        onChange={(event) => changeText(event.target.value)}
      />
      <dl className='grid grid-cols-3 gap-3'>
        <div>
          <dt className={HINT}>Tokens</dt>
          <dd
            aria-live='polite'
            className='text-2xl font-semibold tabular-nums'
          >
            {tokens}
          </dd>
        </div>
        <div>
          <dt className={HINT}>Letters</dt>
          <dd className='text-2xl font-semibold tabular-nums'>{letters}</dd>
        </div>
        <div>
          <dt className={HINT}>Cost to send</dt>
          <dd className='text-2xl font-semibold tabular-nums max-sm:text-lg'>
            {costOf(tokens)}
          </dd>
        </div>
      </dl>
      <div className='flex flex-col gap-1.5'>
        <Meter value={share * 100} label='Share of the limit' />
        <span className={windowClassOf(tokens)}>{windowLineOf(tokens)}</span>
      </div>
      <div className={cn(WELL, 'flex flex-col gap-3 p-3')}>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <p aria-live='polite' className={HINT}>
            {detailOf(pickedPiece)}
          </p>
          <Label className='font-normal'>
            <Switch checked={isTinted} onCheckedChange={setIsTinted} />
            Show the cuts
          </Label>
        </div>
        <p
          className={TOKENS}
          tabIndex={0}
          role='group'
          aria-label='Tokens'
          onMouseLeave={() => setPicked(null)}
          onKeyDown={press}
        >
          {tokens === 0 && (
            <span className='text-muted-foreground'>
              The pieces appear here as you type.
            </span>
          )}
          {pieces.map((piece, index) => (
            <span
              key={index}
              className={cn(
                TOKEN,
                picked === index && 'ring-foreground/60 ring-1'
              )}
              style={tintOf(index, isTinted)}
              onMouseEnter={() => setPicked(index)}
              onClick={() => setPicked(index)}
            >
              {piece}
            </span>
          ))}
        </p>
      </div>
    </PanelCard>
  );
}

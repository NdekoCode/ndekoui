'use client';

import { useId, useState } from 'react';

import {
  ArrowDownIcon,
  ArrowUpIcon,
  FileTextIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { revealIn } from '@/registry/ndeko/ui/page-moves';

import {
  NEW_FILE,
  OLD_FILE,
  isChange,
  linesBetween,
  pairsOf,
  wordPieces,
  type Kind,
  type Pair,
  type Piece,
} from './_parts/diff';
import {
  CARD,
  CODE,
  Counts,
  HEAD,
  Mark,
  NUMBER,
  PIECE_CLASS,
  ROW_CLASS,
} from './_parts/looks';

const SIDE =
  'min-w-0 flex-1 overflow-x-auto overscroll-x-contain focus-visible:ring-ring/25 outline-none focus-visible:ring-[3px] focus-visible:ring-inset';

const LINE =
  'flex min-w-max transition-colors duration-150 data-lit:inset-ring-2 data-lit:inset-ring-primary/50';

const BLANK = 'bg-foreground/[0.03] h-6 w-full';

/** The space kept above a line that is brought into view. */
const REVEAL_GAP = 48;

const LINES = linesBetween(OLD_FILE, NEW_FILE);

const PAIRS = pairsOf(LINES);

/** The first row of every change. */
const STARTS = PAIRS.filter((pair, index) => {
  const previous = PAIRS[index - 1];
  const followsChange = previous !== undefined && isChange(previous);
  return isChange(pair) && !followsChange;
}).map((pair) => pair.index);

const COUNT = STARTS.length;

type Side = 'old' | 'new';

type SideLook = {
  side: Side;
  name: string;
  numberKey: 'oldNumber' | 'newNumber';
  hides: Kind;
};

const OLD_SIDE: SideLook = {
  side: 'old',
  name: 'Before',
  numberKey: 'oldNumber',
  hides: 'added',
};

const NEW_SIDE: SideLook = {
  side: 'new',
  name: 'After',
  numberKey: 'newNumber',
  hides: 'removed',
};

const SIDES = [OLD_SIDE, NEW_SIDE];

/** Only a line that replaces another one shows which words changed. */
function piecesOn(look: SideLook, pair: Pair): Piece[] {
  const { old: before, new: after } = pair;
  const isPaired = before !== undefined && after !== undefined;
  if (isPaired && isChange(pair)) {
    const pieces = wordPieces(before.text, after.text);
    return pieces.filter((piece) => piece.kind !== look.hides);
  }
  const text = pair[look.side]?.text ?? '';
  return wordPieces(text, text);
}

function rowIdOf(baseId: string, look: SideLook, index: number) {
  return `${baseId}-${look.name}-${index}`;
}

function placeTextOf(place: number | null) {
  if (place === null) {
    return countOf(COUNT, 'change');
  }
  return `Change ${place + 1} of ${COUNT}`;
}

type SideLineProps = {
  look: SideLook;
  pair: Pair;
  isLit: boolean;
};

function SideLine({ look, pair, isLit }: SideLineProps) {
  const line = pair[look.side];
  if (!line) {
    return <div aria-hidden='true' className={BLANK} />;
  }
  return (
    <div
      data-lit={isLit || undefined}
      className={cn(LINE, ROW_CLASS[line.kind])}
    >
      <span className={NUMBER}>{line[look.numberKey]}</span>
      <Mark kind={line.kind} />
      <code className='pr-4 whitespace-pre'>
        {piecesOn(look, pair).map((piece, index) => (
          <span key={index} className={PIECE_CLASS[piece.kind]}>
            {piece.text}
          </span>
        ))}
      </code>
    </div>
  );
}

export default function DiffViewer01() {
  const baseId = useId();
  const [place, setPlace] = useState<number | null>(null);
  const litRow = place !== null && STARTS[place];

  function goTo(next: number) {
    setPlace(next);
    revealIn(baseId, rowIdOf(baseId, NEW_SIDE, STARTS[next]), REVEAL_GAP);
  }

  function goOn() {
    const current = place ?? -1;
    goTo((current + 1) % COUNT);
  }

  function goBack() {
    const current = place ?? 0;
    goTo((current + COUNT - 1) % COUNT);
  }

  return (
    <section
      aria-label='Two versions side by side'
      className={cn(CARD, 'max-w-5xl')}
    >
      <header className={HEAD}>
        <FileTextIcon className='text-muted-foreground size-4' />
        <h3 className='min-w-0 truncate font-mono text-xs font-medium'>
          src/prices.rs
        </h3>
        <Counts lines={LINES} />
        <div className='ml-auto flex items-center gap-1'>
          <p
            role='status'
            className='text-muted-foreground text-xs tabular-nums'
          >
            {placeTextOf(place)}
          </p>
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label='Previous change'
            onClick={goBack}
          >
            <ArrowUpIcon />
          </Button>
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label='Next change'
            onClick={goOn}
          >
            <ArrowDownIcon />
          </Button>
        </div>
      </header>
      <div
        id={baseId}
        tabIndex={0}
        role='region'
        aria-label='Lines'
        className={cn(
          CODE,
          'focus-visible:inset-ring-ring/40 flex max-h-96 flex-col overflow-y-auto outline-none focus-visible:inset-ring-2 md:flex-row md:items-start'
        )}
      >
        {SIDES.map((look) => (
          <div
            key={look.side}
            role='group'
            tabIndex={0}
            aria-label={look.name}
            className={cn(
              SIDE,
              'md:last:hairline-l border-border shrink-0 md:shrink'
            )}
          >
            <p className='text-muted-foreground px-3 py-1 font-sans text-xs'>
              {look.name}
            </p>
            <div className='w-max min-w-full'>
              {PAIRS.map((pair) => (
                <div key={pair.index} id={rowIdOf(baseId, look, pair.index)}>
                  <SideLine
                    look={look}
                    pair={pair}
                    isLit={pair.index === litRow}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

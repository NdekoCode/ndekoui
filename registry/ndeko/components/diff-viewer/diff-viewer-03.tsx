'use client';

import { useId, useState } from 'react';

import { CheckIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Kbd } from '@/registry/ndeko/ui/kbd';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

import { wordPieces, type Piece } from './_parts/diff';
import { CARD, HEAD } from './_parts/looks';

const OLD_TEXT =
  'Our rye loaf is baked every night with flour from the mill at Windmill Yard. It keeps for three days in a paper bag. Ask at the counter if you want it sliced, we do it for free.';

const NEW_TEXT =
  'Our rye loaf is baked every night with whole flour from the mill at Mill Bridge. It keeps for five days in a cloth bag. Ask at the counter if you want it sliced.';

const MARK =
  'focus-visible:ring-ring/50 data-lit:ring-primary/60 cursor-pointer rounded-sm px-0.5 outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-[3px] data-lit:ring-2';

const REMOVED =
  'bg-destructive/15 text-destructive-ink line-through decoration-1';

const ADDED = 'bg-success/20 text-success-foreground no-underline';

type Answer = 'waiting' | 'taken' | 'refused';

type Chunk = {
  same: string;
  removed: string;
  added: string;
};

function isChangeChunk(chunk: Chunk) {
  return chunk.same === '';
}

function isChangePiece(piece?: Piece) {
  return piece !== undefined && piece.kind !== 'same';
}

/** A space between two changes belongs to both, so that they read as one. */
function joinedSpaces(pieces: Piece[]) {
  return pieces.flatMap((piece, index): Piece[] => {
    const { kind, text } = piece;
    const isSpace = kind === 'same' && text.trim() === '';
    const followsChange = isChangePiece(pieces[index - 1]);
    const leadsToChange = isChangePiece(pieces[index + 1]);
    const isBetween = followsChange && leadsToChange;
    if (isSpace && isBetween) {
      return [
        { kind: 'removed', text },
        { kind: 'added', text },
      ];
    }
    return [piece];
  });
}

function chunksBetween(before: string, after: string) {
  const chunks: Chunk[] = [];
  for (const { kind, text } of joinedSpaces(wordPieces(before, after))) {
    const isSame = kind === 'same';
    let chunk = chunks.at(-1);
    if (!chunk || isChangeChunk(chunk) === isSame) {
      chunk = { same: '', removed: '', added: '' };
      chunks.push(chunk);
    }
    chunk[kind] += text;
  }
  return chunks;
}

const CHUNKS = chunksBetween(OLD_TEXT, NEW_TEXT);

type Review = {
  /** One answer for each chunk. Those of the unchanged chunks are never read. */
  answers: Answer[];
  lit: number | null;
};

function isWaitingAt(answers: Answer[], index: number) {
  return isChangeChunk(CHUNKS[index]) && answers[index] === 'waiting';
}

function reviewOf(answers: Answer[]): Review {
  const next = answers.findIndex((_, index) => isWaitingAt(answers, index));
  if (next < 0) {
    return { answers, lit: null };
  }
  return { answers, lit: next };
}

const FIRST_REVIEW = reviewOf(CHUNKS.map(() => 'waiting'));

function answered({ answers, lit }: Review, answer: Answer) {
  if (lit === null) {
    return reviewOf(answers);
  }
  return reviewOf(answers.with(lit, answer));
}

function restTaken({ answers }: Review) {
  const taken = answers.map((answer) => {
    if (answer === 'waiting') {
      return 'taken';
    }
    return answer;
  });
  return reviewOf(taken);
}

function textOf(chunk: Chunk, answer: Answer) {
  if (!isChangeChunk(chunk)) {
    return chunk.same;
  }
  if (answer === 'taken') {
    return chunk.added;
  }
  return chunk.removed;
}

function resultOf(answers: Answer[]) {
  return CHUNKS.map((chunk, index) => textOf(chunk, answers[index])).join('');
}

function answerForKey(key: string): Answer | null {
  switch (key.toLowerCase()) {
    case 'y':
      return 'taken';
    case 'n':
      return 'refused';
    default:
      return null;
  }
}

function leftTextOf(count: number) {
  if (count === 0) {
    return 'Every change has an answer';
  }
  return `${countOf(count, 'change')} to answer`;
}

function changeLabelOf(chunk: Chunk) {
  const removed = chunk.removed.trim();
  const added = chunk.added.trim();
  if (added === '') {
    return `Remove: ${removed}`;
  }
  if (removed === '') {
    return `Add: ${added}`;
  }
  return `Replace ${removed} with ${added}`;
}

type ChunkViewProps = {
  id: string;
  chunk: Chunk;
  answer: Answer;
  isLit: boolean;
  onLight: () => void;
  onReopen: () => void;
};

function ChunkView({
  id,
  chunk,
  answer,
  isLit,
  onLight,
  onReopen,
}: ChunkViewProps) {
  if (!isChangeChunk(chunk)) {
    return <span>{chunk.same}</span>;
  }
  if (answer === 'waiting') {
    return (
      <span
        id={id}
        role='button'
        tabIndex={0}
        aria-label={changeLabelOf(chunk)}
        data-lit={isLit || undefined}
        className={MARK}
        onClick={onLight}
        onFocus={onLight}
      >
        <del className={REMOVED}>{chunk.removed}</del>
        <ins className={ADDED}>{chunk.added}</ins>
      </span>
    );
  }

  function pressKey(event: React.KeyboardEvent) {
    const isPress = event.key === 'Enter' || event.key === ' ';
    if (isPress) {
      event.preventDefault();
      onReopen();
    }
  }

  return (
    <span
      role='button'
      tabIndex={0}
      title='Look at this change again'
      className='hover:bg-foreground/5 focus-visible:ring-ring/50 decoration-foreground/30 cursor-pointer rounded-sm underline decoration-dotted underline-offset-4 outline-none focus-visible:ring-[3px]'
      onClick={onReopen}
      onKeyDown={pressKey}
    >
      {textOf(chunk, answer)}
    </span>
  );
}

export default function DiffViewer03() {
  const baseId = useId();
  const startId = `${baseId}-start`;
  const [review, setReview] = useState(FIRST_REVIEW);
  const { answers, lit } = review;
  const waiting = CHUNKS.filter((_, index) => isWaitingAt(answers, index));

  function markIdOf(index: number) {
    return `${baseId}-${index}`;
  }

  function show(next: Review) {
    setReview(next);
    if (next.lit === null) {
      focusOn(startId);
      return;
    }
    focusOn(markIdOf(next.lit));
  }

  function light(index: number) {
    setReview((current) => ({ ...current, lit: index }));
  }

  function pressKey(event: React.KeyboardEvent) {
    const hasModifier = event.metaKey || event.ctrlKey;
    const answer = answerForKey(event.key);
    if (hasModifier || !answer) {
      return;
    }
    event.preventDefault();
    show(answered(review, answer));
  }

  return (
    <section
      aria-label='Suggested wording'
      className={cn(CARD, 'max-w-xl')}
      onKeyDown={pressKey}
    >
      <header className={HEAD}>
        <h3 className='text-sm font-medium'>Rye loaf, shop page</h3>
        <p role='status' className='text-muted-foreground text-xs tabular-nums'>
          {leftTextOf(waiting.length)}
        </p>
        <CopyButton
          className='ml-auto'
          text={resultOf(answers)}
          label='Copy the text as it stands'
        />
      </header>
      <p className='p-5 text-base leading-8 text-pretty'>
        {CHUNKS.map((chunk, index) => (
          <span key={index}>
            <ChunkView
              id={markIdOf(index)}
              chunk={chunk}
              answer={answers[index]}
              isLit={lit === index}
              onLight={() => light(index)}
              onReopen={() =>
                show({ answers: answers.with(index, 'waiting'), lit: index })
              }
            />
          </span>
        ))}
      </p>
      <footer className='hairline-t border-border flex min-h-14 flex-wrap items-center gap-2 px-4 py-2.5'>
        {lit !== null && (
          <>
            <Button size='sm' onClick={() => show(answered(review, 'taken'))}>
              <CheckIcon />
              Accept
              <Kbd className='ml-1'>Y</Kbd>
            </Button>
            <Button
              variant='outline'
              size='sm'
              onClick={() => show(answered(review, 'refused'))}
            >
              <XIcon />
              Keep the old
              <Kbd className='ml-1'>N</Kbd>
            </Button>
          </>
        )}
        <div className='ml-auto flex items-center gap-1'>
          {waiting.length > 0 && (
            <Button
              variant='ghost'
              size='sm'
              onClick={() => show(restTaken(review))}
            >
              Accept the rest
            </Button>
          )}
          {waiting.length === 0 && (
            <Button
              id={startId}
              variant='ghost'
              size='sm'
              onClick={() => show(FIRST_REVIEW)}
            >
              Start again
            </Button>
          )}
        </div>
      </footer>
    </section>
  );
}

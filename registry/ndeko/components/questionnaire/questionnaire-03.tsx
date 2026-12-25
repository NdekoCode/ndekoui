'use client';

import { useId, useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

import { BAR, BAR_FILL, CARD, barStyleOf } from './_parts/looks';

const TOPICS = [
  'The bread stays fresh',
  'The shop is easy to find',
  'The staff knows the products',
  'The prices are fair',
  'The opening hours suit me',
];

const LEVELS = ['Not at all', 'A little', 'Partly', 'Mostly', 'Fully'];

const DOT =
  'hairline-ring ring-foreground/25 group-hover/cell:ring-foreground/50 group-focus-visible/cell:ring-ring/50 group-aria-checked/cell:bg-primary group-aria-checked/cell:ring-primary flex size-5 items-center justify-center rounded-full transition-[background-color,box-shadow] duration-150 group-focus-visible/cell:ring-[3px]';

const CELL =
  'group/cell flex h-11 w-full cursor-pointer items-center justify-center gap-2 outline-none max-sm:h-10 max-sm:justify-start max-sm:px-1';

const ROW =
  'hairline-b border-border data-missing:bg-destructive/[0.06] transition-colors duration-200 last:border-b-0 max-sm:flex max-sm:flex-col max-sm:py-3 sm:table-row';

const LAST_LEVEL = LEVELS.length - 1;

type Answer = number | null;

const NO_ANSWERS: Answer[] = TOPICS.map(() => null);

function levelAfterKey(level: Answer, key: string) {
  if (key === 'ArrowRight') {
    return Math.min((level ?? -1) + 1, LAST_LEVEL);
  }
  if (key === 'ArrowLeft') {
    return Math.max((level ?? LAST_LEVEL + 1) - 1, 0);
  }
  return null;
}

function tabStopOf(isStop: boolean) {
  if (isStop) {
    return 0;
  }
  return -1;
}

type TopicRowProps = {
  /** The start of the id of each answer: the level comes after it. */
  baseId: string;
  topic: string;
  answer: Answer;
  isMissing: boolean;
  onAnswer: (level: number) => void;
};

function TopicRow({
  baseId,
  topic,
  answer,
  isMissing,
  onAnswer,
}: TopicRowProps) {
  function pressKey(event: React.KeyboardEvent) {
    const next = levelAfterKey(answer, event.key);
    if (next === null) {
      return;
    }
    event.preventDefault();
    onAnswer(next);
    focusOn(`${baseId}-${next}`);
  }

  return (
    <div
      role='radiogroup'
      aria-label={topic}
      data-missing={isMissing || undefined}
      className={ROW}
      onKeyDown={pressKey}
    >
      <div className='px-4 text-[13px] text-pretty sm:table-cell sm:py-2 sm:align-middle'>
        {topic}
      </div>
      {LEVELS.map((label, level) => (
        <div
          key={label}
          className='max-sm:px-3 sm:table-cell sm:w-20 sm:align-middle'
        >
          <button
            type='button'
            role='radio'
            id={`${baseId}-${level}`}
            tabIndex={tabStopOf(level === (answer ?? 0))}
            aria-label={label}
            aria-checked={level === answer}
            className={CELL}
            onClick={() => onAnswer(level)}
          >
            <span className={DOT}>
              {level === answer && (
                <span className='bg-primary-foreground size-2 rounded-full transition-transform duration-150 starting:scale-0' />
              )}
            </span>
            <span className='text-muted-foreground text-xs sm:hidden'>
              {label}
            </span>
          </button>
        </div>
      ))}
    </div>
  );
}

export default function Questionnaire03() {
  const baseId = useId();
  const [answers, setAnswers] = useState(NO_ANSWERS);
  const [showsMissing, setShowsMissing] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const left = answers.filter((answer) => answer === null).length;
  const done = TOPICS.length - left;

  function answerTopic(topic: number, level: number) {
    setAnswers(answers.with(topic, level));
    setIsSent(false);
  }

  function send() {
    const missing = answers.indexOf(null);
    const isWhole = missing < 0;
    setShowsMissing(!isWhole);
    setIsSent(isWhole);
    if (!isWhole) {
      focusOn(`${baseId}-${missing}-0`);
    }
  }

  function message() {
    if (isSent) {
      return 'Thank you, your answers are in';
    }
    if (showsMissing) {
      return `${countOf(left, 'line')} still waiting, marked above`;
    }
    return `${done} of ${TOPICS.length} answered`;
  }

  return (
    <section
      aria-label='How much do you agree?'
      className={cn(CARD, 'max-w-3xl')}
    >
      <header className='p-4'>
        <h3 className='text-base font-semibold'>How much do you agree?</h3>
        <p className='text-muted-foreground text-[13px]'>
          One answer for each line, five lines in all.
        </p>
      </header>
      <div className='hairline-t border-border w-full sm:table'>
        <div
          aria-hidden='true'
          className='text-muted-foreground hidden text-xs sm:table-row'
        >
          <div className='hairline-b border-border table-cell px-4 py-2' />
          {LEVELS.map((label) => (
            <div
              key={label}
              className='hairline-b border-border table-cell py-2 text-center'
            >
              {label}
            </div>
          ))}
        </div>
        {TOPICS.map((topic, index) => (
          <TopicRow
            key={topic}
            baseId={`${baseId}-${index}`}
            topic={topic}
            answer={answers[index]}
            isMissing={showsMissing && answers[index] === null}
            onAnswer={(level) => answerTopic(index, level)}
          />
        ))}
      </div>
      <footer className='hairline-t border-border flex flex-wrap items-center gap-3 px-4 py-3'>
        <div className='flex min-w-40 flex-1 flex-col gap-1.5'>
          <p
            role='status'
            className='text-muted-foreground text-xs tabular-nums'
          >
            {message()}
          </p>
          <span className={BAR}>
            <span
              className={BAR_FILL}
              style={barStyleOf(done, TOPICS.length)}
            />
          </span>
        </div>
        <Button disabled={isSent} onClick={send}>
          Send
        </Button>
      </footer>
    </section>
  );
}

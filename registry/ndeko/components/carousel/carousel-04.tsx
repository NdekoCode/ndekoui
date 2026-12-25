'use client';

import { Fragment, useState } from 'react';

import { Button } from '@/registry/ndeko/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
} from '@/registry/ndeko/ui/carousel';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-md flex-col gap-4 rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const CHOICE =
  'bg-foreground/[0.03] hover:bg-foreground/[0.06] focus-visible:ring-ring/25 aria-pressed:bg-primary/10 aria-pressed:text-primary-ink h-10 w-full cursor-pointer rounded-lg px-3 text-left text-[13px] transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const QUESTIONS = [
  {
    text: 'What brings you to the library most often?',
    short: 'Comes for',
    choices: ['Books to take home', 'A quiet table', 'The evening talks'],
  },
  {
    text: 'When would you like us to open longer?',
    short: 'Longer on',
    choices: ['Weekday evenings', 'Sunday mornings', 'It is fine as it is'],
  },
  {
    text: 'How should we tell you about new books?',
    short: 'Told by',
    choices: ['A letter each month', 'A shelf by the door', 'No need to'],
  },
];

type Answers = readonly (string | undefined)[];

const NO_ANSWERS: Answers = QUESTIONS.map(() => undefined);

function answeredTextOf(answers: Answers) {
  const answered = answers.filter((answer) => answer !== undefined);
  return `${answered.length} of ${QUESTIONS.length} answered`;
}

function nextLabelOf(hasAnswer: boolean) {
  if (hasAnswer) {
    return 'Next question';
  }
  return 'Skip this question';
}

export default function Carousel04() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(NO_ANSWERS);
  const isEnd = index === QUESTIONS.length;
  const hasAnswer = answers[index] !== undefined;

  function pick(position: number, choice: string) {
    setAnswers(answers.with(position, choice));
    setIndex(position + 1);
  }

  function restart() {
    setAnswers(NO_ANSWERS);
    setIndex(0);
  }

  return (
    <section aria-label='Library survey' className={CARD}>
      <div className='flex items-center justify-between gap-3'>
        <h3 className='text-sm font-medium'>Three short questions</h3>
        <p
          aria-live='polite'
          className='text-muted-foreground text-xs tabular-nums'
        >
          {answeredTextOf(answers)}
        </p>
      </div>
      <Carousel aria-label='Questions' index={index} onIndexChange={setIndex}>
        <CarouselContent>
          {QUESTIONS.map((question, position) => (
            <CarouselItem
              key={question.short}
              className='flex flex-col gap-2 p-1'
            >
              <p className='mb-1 min-h-10 text-[13px] font-medium text-balance'>
                {question.text}
              </p>
              {question.choices.map((choice) => (
                <button
                  key={choice}
                  type='button'
                  aria-pressed={answers[position] === choice}
                  className={CHOICE}
                  onClick={() => pick(position, choice)}
                >
                  {choice}
                </button>
              ))}
            </CarouselItem>
          ))}
          <CarouselItem className='flex flex-col items-center gap-3 p-1 text-center'>
            {isEnd && <DrawnCheck tone='success' className='size-8' />}
            <p className='text-[13px] font-medium'>
              Thank you, here is what we noted
            </p>
            <dl className='grid w-full grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-start text-[13px]'>
              {QUESTIONS.map(({ short }, position) => (
                <Fragment key={short}>
                  <dt className='text-muted-foreground'>{short}</dt>
                  <dd className='truncate'>{answers[position] ?? 'Skipped'}</dd>
                </Fragment>
              ))}
            </dl>
            <Button variant='outline' size='sm' onClick={restart}>
              Answer again
            </Button>
          </CarouselItem>
        </CarouselContent>
        <div className='flex h-9 items-center justify-between gap-3 pt-2'>
          <CarouselDots />
          {!isEnd && (
            <Button
              variant='ghost'
              size='sm'
              onClick={() => setIndex(index + 1)}
            >
              {nextLabelOf(hasAnswer)}
            </Button>
          )}
        </div>
      </Carousel>
    </section>
  );
}

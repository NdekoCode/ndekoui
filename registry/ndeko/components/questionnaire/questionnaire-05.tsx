'use client';

import { useState } from 'react';

import {
  ArrowLeftIcon,
  CheckIcon,
  ChevronRightIcon,
  RotateCcwIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { CARD, CHOICE, STEP } from './_parts/looks';

type StepName =
  'kind' | 'guests' | 'allergies' | 'pickup' | 'address' | 'result';

type Step = {
  title: string;
  /** The word that stands for the question in the list of answers. */
  short: string;
  choices: { text: string; next: StepName }[];
};

const STEPS: Record<StepName, Step> = {
  kind: {
    title: 'What is the cake for?',
    short: 'For',
    choices: [
      { text: 'A birthday', next: 'guests' },
      { text: 'A meeting at work', next: 'pickup' },
      { text: 'Just for me', next: 'allergies' },
    ],
  },
  guests: {
    title: 'How many people will share it?',
    short: 'Guests',
    choices: [
      { text: 'Up to eight', next: 'allergies' },
      { text: 'Up to twenty', next: 'allergies' },
      { text: 'More than twenty', next: 'pickup' },
    ],
  },
  allergies: {
    title: 'Is there something to leave out?',
    short: 'Without',
    choices: [
      { text: 'Nuts', next: 'pickup' },
      { text: 'Sesame', next: 'pickup' },
      { text: 'None that I know of', next: 'pickup' },
    ],
  },
  pickup: {
    title: 'How does it get to you?',
    short: 'Delivery',
    choices: [
      { text: 'I will come to the shop', next: 'result' },
      { text: 'Bring it to me', next: 'address' },
    ],
  },
  address: {
    title: 'Where do you live?',
    short: 'Address',
    choices: [
      { text: 'On the coast road', next: 'result' },
      { text: 'Up the hill', next: 'result' },
      { text: 'Somewhere else', next: 'result' },
    ],
  },
  result: {
    title: 'Here is what we suggest',
    short: 'Result',
    choices: [],
  },
};

const PATH_ROW =
  'hover:bg-foreground/5 focus-visible:ring-ring/40 flex w-full cursor-pointer items-start gap-2.5 rounded-md p-1.5 text-left outline-none transition-[background-color,opacity,translate] duration-200 focus-visible:ring-[3px] starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-opacity';

type Past = {
  step: StepName;
  text: string;
};

function cakeFor(past: Past[]) {
  const answers = past.map((asked) => asked.text);
  const isBig = answers.includes('More than twenty');
  const isWork = answers.includes('A meeting at work');
  if (isBig || isWork) {
    return 'Two trays of plum cake, already cut';
  }
  if (answers.includes('Nuts')) {
    return 'The honey cake, made without nuts';
  }
  if (answers.includes('Just for me')) {
    return 'One slice of each cake in a box';
  }
  return 'The honey cake, whole, with candles';
}

function deliveryFor(past: Past[]) {
  const answers = past.map((asked) => asked.text);
  if (answers.includes('I will come to the shop')) {
    return 'Ready at the counter from eight.';
  }
  if (answers.includes('On the coast road')) {
    return 'The van passes before nine.';
  }
  if (answers.includes('Up the hill')) {
    return 'The van passes before eleven.';
  }
  return 'We call you to agree on a place.';
}

export default function Questionnaire05() {
  const [past, setPast] = useState<Past[]>([]);
  const [stepName, setStepName] = useState<StepName>('kind');
  const step = STEPS[stepName];
  const isAtStart = past.length === 0;

  function choose(text: string, next: StepName) {
    setPast([...past, { step: stepName, text }]);
    setStepName(next);
  }

  function returnTo(place: number) {
    setPast(past.slice(0, place));
    setStepName(past[place].step);
  }

  return (
    <section
      aria-label='Find a cake'
      className={cn(CARD, 'min-h-88 max-w-2xl sm:flex-row')}
    >
      <div
        className='flex min-w-0 flex-1 flex-col gap-4 p-5'
        aria-live='polite'
      >
        <div key={stepName} className={STEP}>
          <h3 className='text-lg font-semibold text-balance'>{step.title}</h3>
          <div className='flex flex-col gap-1.5'>
            {step.choices.map(({ text, next }) => (
              <button
                key={text}
                type='button'
                className={CHOICE}
                onClick={() => choose(text, next)}
              >
                <span className='flex-1'>{text}</span>
                <ChevronRightIcon className='text-muted-foreground size-4' />
              </button>
            ))}
          </div>
          {stepName === 'result' && (
            <>
              <div className='bg-primary/8 flex flex-col gap-1 rounded-lg p-4'>
                <p className='text-sm font-semibold'>{cakeFor(past)}</p>
                <p className='text-muted-foreground text-[13px]'>
                  {deliveryFor(past)}
                </p>
              </div>
              <Button
                variant='outline'
                className='w-fit'
                onClick={() => returnTo(0)}
              >
                <RotateCcwIcon />
                Start over
              </Button>
            </>
          )}
        </div>
        <Button
          variant='ghost'
          size='sm'
          className='mt-auto -ml-2 w-fit'
          disabled={isAtStart}
          onClick={() => returnTo(past.length - 1)}
        >
          <ArrowLeftIcon />
          Back
        </Button>
      </div>
      <aside
        aria-label='Your answers'
        className='bg-foreground/[0.025] hairline-t border-border sm:hairline-l flex flex-col gap-1 p-4 sm:w-56 sm:shrink-0 sm:border-t-0'
      >
        <p className='px-1.5 pb-1 text-xs font-medium'>Your answers</p>
        {past.map((asked, place) => (
          <button
            key={asked.step}
            type='button'
            title='Change this answer'
            className={PATH_ROW}
            onClick={() => returnTo(place)}
          >
            <CheckIcon className='text-success-foreground mt-0.5 size-3.5 shrink-0' />
            <span className='flex min-w-0 flex-col'>
              <span className='text-muted-foreground text-xs'>
                {STEPS[asked.step].short}
              </span>
              <span className='text-[13px] text-pretty'>{asked.text}</span>
            </span>
          </button>
        ))}
        {isAtStart && (
          <p className='text-muted-foreground px-1.5 text-xs text-pretty'>
            They will line up here. Press one to change it, the next questions
            may differ.
          </p>
        )}
      </aside>
    </section>
  );
}

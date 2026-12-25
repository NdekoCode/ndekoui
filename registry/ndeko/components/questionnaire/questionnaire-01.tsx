'use client';

import { useEffect, useRef, useState } from 'react';

import { ArrowLeftIcon, CheckIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Kbd } from '@/registry/ndeko/ui/kbd';

import { BAR, BAR_FILL, CARD, CHOICE, STEP, barStyleOf } from './_parts/looks';

const QUESTIONS = [
  {
    title: 'How do you usually buy your bread?',
    choices: [
      'At the counter',
      'By delivery',
      'At the market',
      'I bake my own',
    ],
  },
  {
    title: 'Which loaf goes first at your table?',
    choices: ['Rye', 'Spelt', 'Poppy rolls', 'Whatever is warm'],
  },
  {
    title: 'When would you like it to arrive?',
    choices: ['Before seven', 'Before nine', 'Around noon', 'In the evening'],
  },
  {
    title: 'What would make you order more often?',
    choices: [
      'Smaller loaves',
      'A weekly plan',
      'More cakes',
      'Nothing, it is fine',
    ],
  },
];

const MOVE_ON_MS = 380;

const LETTERS = ['A', 'B', 'C', 'D'];

const LETTER =
  'keycap-3d text-muted-foreground flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-medium';

type Survey = {
  place: number;
  answers: (number | null)[];
  /** An answer was just picked: the next question comes after a short pause. */
  isMoving: boolean;
};

const FIRST_SURVEY: Survey = {
  place: 0,
  answers: QUESTIONS.map(() => null),
  isMoving: false,
};

function isFinished(survey: Survey) {
  return survey.place === QUESTIONS.length;
}

function answered(survey: Survey, choice: number): Survey {
  return { ...survey, answers: survey.answers.with(survey.place, choice) };
}

function chosen(survey: Survey, choice: number): Survey {
  return { ...answered(survey, choice), isMoving: true };
}

function movedOn(survey: Survey): Survey {
  return { ...survey, place: survey.place + 1, isMoving: false };
}

function movedBack(survey: Survey): Survey {
  return { ...survey, place: survey.place - 1, isMoving: false };
}

function choiceAfter(answer: number | null, count: number) {
  if (answer === null) {
    return 0;
  }
  return (answer + 1) % count;
}

function choiceBefore(answer: number | null, count: number) {
  if (answer === null) {
    return count - 1;
  }
  return (answer + count - 1) % count;
}

/** The survey after a key, or null when the key means nothing here. */
function pressed(survey: Survey, key: string) {
  if (isFinished(survey)) {
    return null;
  }
  const letter = LETTERS.indexOf(key.toUpperCase());
  if (letter >= 0) {
    return chosen(survey, letter);
  }
  const answer = survey.answers[survey.place];
  const count = QUESTIONS[survey.place].choices.length;
  if (key === 'ArrowDown') {
    return answered(survey, choiceAfter(answer, count));
  }
  if (key === 'ArrowUp') {
    return answered(survey, choiceBefore(answer, count));
  }
  if (key === 'Enter' && answer !== null) {
    return movedOn(survey);
  }
  return null;
}

function placeTextOf(survey: Survey) {
  if (isFinished(survey)) {
    return 'Done';
  }
  return `${survey.place + 1} of ${QUESTIONS.length}`;
}

function keepEnter(event: React.KeyboardEvent) {
  if (event.key === 'Enter') {
    event.stopPropagation();
  }
}

type StepProps = {
  place: number;
  answer: number | null;
  onChoose: (choice: number) => void;
};

function Step({ place, answer, onChoose }: StepProps) {
  const { title, choices } = QUESTIONS[place];

  return (
    <div className={STEP}>
      <h3 className='text-xl font-semibold text-balance'>{title}</h3>
      <div
        role='radiogroup'
        aria-label={title}
        className='flex flex-col gap-1.5'
      >
        {choices.map((text, choice) => (
          <button
            key={text}
            type='button'
            role='radio'
            aria-checked={answer === choice}
            className={CHOICE}
            onClick={() => onChoose(choice)}
          >
            <span aria-hidden='true' className={LETTER}>
              {LETTERS[choice]}
            </span>
            <span className='flex-1'>{text}</span>
            {answer === choice && (
              <CheckIcon className='text-primary-ink size-4 transition-[opacity,scale] duration-150 starting:scale-50 starting:opacity-0' />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Questionnaire01() {
  const frameRef = useRef<HTMLElement>(null);
  const [survey, setSurvey] = useState(FIRST_SURVEY);

  useEffect(() => {
    if (!survey.isMoving) {
      return;
    }
    const timer = setTimeout(() => {
      setSurvey(movedOn(survey));
      frameRef.current?.focus();
    }, MOVE_ON_MS);
    return () => clearTimeout(timer);
  }, [survey]);

  function pressKey(event: React.KeyboardEvent) {
    const hasModifier = event.metaKey || event.ctrlKey;
    if (hasModifier) {
      return;
    }
    const next = pressed(survey, event.key);
    if (next) {
      event.preventDefault();
      setSurvey(next);
    }
  }

  function show(next: Survey) {
    setSurvey(next);
    frameRef.current?.focus();
  }

  return (
    <section
      ref={frameRef}
      tabIndex={0}
      aria-label='Four questions about bread'
      className={cn(
        CARD,
        'focus-visible:ring-ring/50 min-h-[25rem] max-w-md gap-6 p-6 outline-none focus-visible:ring-[3px]'
      )}
      onKeyDown={pressKey}
    >
      <div className='flex items-center gap-3' onKeyDown={keepEnter}>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Previous question'
          disabled={survey.place === 0}
          onClick={() => show(movedBack(survey))}
        >
          <ArrowLeftIcon />
        </Button>
        <span className={BAR}>
          <span
            className={BAR_FILL}
            style={barStyleOf(survey.place, QUESTIONS.length)}
          />
        </span>
        <p
          role='status'
          className='text-muted-foreground shrink-0 text-xs tabular-nums'
        >
          {placeTextOf(survey)}
        </p>
      </div>
      {isFinished(survey) && (
        <div className='flex flex-1 flex-col items-center justify-center gap-3 text-center transition-opacity duration-300 starting:opacity-0'>
          <span className='bg-success/10 text-success-foreground flex size-11 items-center justify-center rounded-full'>
            <CheckIcon className='size-5' />
          </span>
          <h3 className='text-xl font-semibold'>Thank you</h3>
          <p className='text-muted-foreground max-w-64 text-[13px] text-pretty'>
            Ines reads every answer on Sunday evening, when the ovens are off.
          </p>
          <Button variant='outline' onClick={() => show(FIRST_SURVEY)}>
            Answer again
          </Button>
        </div>
      )}
      {!isFinished(survey) && (
        <>
          <Step
            key={survey.place}
            place={survey.place}
            answer={survey.answers[survey.place]}
            onChoose={(choice) => setSurvey(chosen(survey, choice))}
          />
          <p className='text-muted-foreground mt-auto flex items-center gap-1.5 text-xs'>
            <Kbd>A</Kbd>
            to
            <Kbd>D</Kbd>
            to answer
          </p>
        </>
      )}
    </section>
  );
}

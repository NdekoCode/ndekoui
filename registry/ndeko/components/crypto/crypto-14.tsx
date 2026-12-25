'use client';

import { useId, useState } from 'react';

import { EyeIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Label } from '@/registry/ndeko/ui/label';

import { Callout, Illustrative, Outcome, Panel } from './_parts/panel';

const WORDS = [
  'harbor',
  'velvet',
  'acorn',
  'ladder',
  'quiet',
  'copper',
  'meadow',
  'tunnel',
  'window',
  'ribbon',
  'candle',
  'orbit',
];

type Question = {
  position: number;
  choices: readonly string[];
};

const QUESTIONS: readonly Question[] = [
  { position: 3, choices: ['ladder', 'acorn', 'ribbon', 'quiet'] },
  { position: 7, choices: ['tunnel', 'velvet', 'meadow', 'candle'] },
  { position: 11, choices: ['candle', 'orbit', 'window', 'copper'] },
];

const WORD_GRID =
  'grid grid-cols-2 gap-1.5 transition-[filter] duration-200 sm:grid-cols-3';

type Step = 'write' | 'check' | 'done';

const STEP_WORDS: Record<Step, string> = {
  write: 'Step 1 of 2. Write the words on paper, in this order.',
  check: 'Step 2 of 2. Pick the words you wrote down.',
  done: 'Your backup is checked.',
};

type Answers = Record<number, string>;

function areAllRight(answers: Answers) {
  return QUESTIONS.every(({ position }) => {
    const wanted = WORDS[position - 1];
    return answers[position] === wanted;
  });
}

function areAllGiven(answers: Answers) {
  return QUESTIONS.every(({ position }) => position in answers);
}

function blurOf(isShown: boolean) {
  if (isShown) {
    return 'blur-none';
  }
  return 'pointer-events-none blur-sm select-none';
}

function choiceVariantOf(isPicked: boolean) {
  if (isPicked) {
    return 'default';
  }
  return 'outline';
}

type QuestionRowProps = {
  question: Question;
  picked: string | undefined;
  onAnswer: (word: string) => void;
};

function QuestionRow({ question, picked, onAnswer }: QuestionRowProps) {
  const label = `Word number ${question.position}`;

  return (
    <div role='group' aria-label={label} className='flex flex-col gap-1.5'>
      <span className='text-[13px] font-medium'>{label}</span>
      <div className='grid grid-cols-2 gap-1.5 sm:grid-cols-4'>
        {question.choices.map((word) => (
          <Button
            key={word}
            type='button'
            variant={choiceVariantOf(picked === word)}
            aria-pressed={picked === word}
            onClick={() => onAnswer(word)}
          >
            {word}
          </Button>
        ))}
      </div>
    </div>
  );
}

type WriteStepProps = {
  isShown: boolean;
  hasWritten: boolean;
  onShow: () => void;
  onWrittenChange: (hasWritten: boolean) => void;
  onCheck: () => void;
};

function WriteStep({
  isShown,
  hasWritten,
  onShow,
  onWrittenChange,
  onCheck,
}: WriteStepProps) {
  const checkId = useId();
  const isUnread = !isShown && !hasWritten;

  return (
    <>
      <div className='relative'>
        <ol aria-hidden={!isShown} className={cn(WORD_GRID, blurOf(isShown))}>
          {WORDS.map((word, index) => (
            <li
              key={word}
              className='bg-foreground/[0.04] flex items-baseline gap-2 rounded-md px-2.5 py-1.5 text-[13px]'
            >
              <span className='text-muted-foreground w-4 text-end text-xs tabular-nums'>
                {index + 1}
              </span>
              <span className='font-mono'>{word}</span>
            </li>
          ))}
        </ol>
        {!isShown && (
          <div className='absolute inset-0 flex items-center justify-center'>
            <Button type='button' variant='outline' onClick={onShow}>
              <EyeIcon />
              Show the words
            </Button>
          </div>
        )}
      </div>
      <Callout tone='warning'>
        Anyone with these words can take everything. No support team will ever
        ask for them. Avoid photos and copies in the cloud.
      </Callout>
      <div className='flex items-center gap-2.5'>
        <Checkbox
          id={checkId}
          checked={hasWritten}
          disabled={isUnread}
          onCheckedChange={onWrittenChange}
        />
        <Label htmlFor={checkId} className='font-normal'>
          I wrote the 12 words on paper
        </Label>
      </div>
      <Button
        type='button'
        size='lg'
        className='w-full'
        disabled={!hasWritten}
        onClick={onCheck}
      >
        Check my backup
      </Button>
    </>
  );
}

export default function Crypto14() {
  const [step, setStep] = useState<Step>('write');
  const [isShown, setIsShown] = useState(false);
  const [hasWritten, setHasWritten] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const [hasError, setHasError] = useState(false);

  function answer(position: number, word: string) {
    setAnswers({ ...answers, [position]: word });
    setHasError(false);
  }

  function verify() {
    if (areAllRight(answers)) {
      setIsShown(false);
      setStep('done');
      return;
    }
    setHasError(true);
  }

  function goBack() {
    setAnswers({});
    setHasError(false);
    setIsShown(false);
    setStep('write');
  }

  return (
    <Panel title='Recovery phrase' hint={STEP_WORDS[step]}>
      {step === 'write' && (
        <WriteStep
          isShown={isShown}
          hasWritten={hasWritten}
          onShow={() => setIsShown(true)}
          onWrittenChange={setHasWritten}
          onCheck={() => setStep('check')}
        />
      )}
      {step === 'check' && (
        <>
          {QUESTIONS.map((question) => (
            <QuestionRow
              key={question.position}
              question={question}
              picked={answers[question.position]}
              onAnswer={(word) => answer(question.position, word)}
            />
          ))}
          <Fold open={hasError}>
            <div role='alert'>
              <Callout tone='danger'>
                At least one word is wrong. Look at your paper again, or go back
                to the words.
              </Callout>
            </div>
          </Fold>
          <div className='flex gap-2'>
            <Button type='button' variant='outline' size='lg' onClick={goBack}>
              See the words again
            </Button>
            <Button
              type='button'
              size='lg'
              className='flex-1'
              disabled={!areAllGiven(answers)}
              onClick={verify}
            >
              Confirm
            </Button>
          </div>
        </>
      )}
      {step === 'done' && (
        <Outcome
          tone='success'
          title='Your wallet can be recovered'
          text='Keep the paper somewhere dry and private. A second copy in another place helps.'
        >
          <Button type='button' variant='outline' onClick={goBack}>
            Review the phrase
          </Button>
        </Outcome>
      )}
      <Illustrative text='Example words, never use them for a real wallet' />
    </Panel>
  );
}

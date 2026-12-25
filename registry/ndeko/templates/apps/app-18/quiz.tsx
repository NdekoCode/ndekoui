'use client';

import {
  ArrowRightIcon,
  CheckIcon,
  RotateCcwIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { RadioGroup, RadioGroupItem } from '@/registry/ndeko/ui/radio-group';

import {
  canCheck,
  hasPassed,
  lessonOf,
  nextLessonOf,
  progressIn,
  resultOf,
  scoreOf,
  withAnswer,
  withCheck,
  withRetry,
  type CourseProps,
  type Question,
} from './model';

const CHOICE =
  'has-[:focus-visible]:ring-ring/25 flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors duration-150 has-[:focus-visible]:ring-[3px]';

type ChoiceState = {
  isPicked: boolean;
  isRight: boolean;
  isChecked: boolean;
};

function choiceLookOf({ isPicked, isRight, isChecked }: ChoiceState) {
  if (isChecked && isRight) {
    return 'bg-success/10 text-success-foreground';
  }
  if (isChecked && isPicked) {
    return 'bg-destructive/10 text-destructive-ink';
  }
  if (isPicked) {
    return 'bg-foreground/[0.07]';
  }
  return 'bg-foreground/[0.03] hover:bg-foreground/[0.06]';
}

type ChoiceRowProps = ChoiceState & {
  label: string;
};

function ChoiceRow({ label, ...state }: ChoiceRowProps) {
  const { isPicked, isRight, isChecked } = state;
  const isAnswer = isChecked && isRight;
  const isMistake = isPicked && !isRight;
  const isWrongPick = isChecked && isMistake;

  return (
    <label className={cn(CHOICE, choiceLookOf(state))}>
      <RadioGroupItem value={label} aria-label={label} />
      <span className='min-w-0 flex-1'>{label}</span>
      {isAnswer && <CheckIcon className='size-4 shrink-0' />}
      {isWrongPick && <XIcon className='size-4 shrink-0' />}
    </label>
  );
}

function labelOf(question: Question, answer: number | null) {
  if (answer === null) {
    return '';
  }
  return question.choices[answer];
}

type QuestionCardProps = {
  question: Question;
  answer: number | null;
  isChecked: boolean;
  onAnswer: (choice: number) => void;
};

function QuestionCard({
  question,
  answer,
  isChecked,
  onAnswer,
}: QuestionCardProps) {
  const { text, choices, right, why } = question;

  function changeAnswer(label: string) {
    onAnswer(choices.indexOf(label));
  }

  return (
    <div className='flex min-w-0 flex-1 flex-col gap-2'>
      <p className='text-[13px] font-medium'>{text}</p>
      <RadioGroup
        value={labelOf(question, answer)}
        disabled={isChecked}
        aria-label={text}
        onValueChange={changeAnswer}
        className='gap-1.5'
      >
        {choices.map((label, index) => (
          <ChoiceRow
            key={label}
            label={label}
            isPicked={answer === index}
            isRight={right === index}
            isChecked={isChecked}
          />
        ))}
      </RadioGroup>
      {isChecked && <p className='text-muted-foreground text-xs'>{why}</p>}
    </div>
  );
}

type QuizProps = Omit<CourseProps, 'player'> & {
  onOpenLesson: (lesson: number) => void;
};

export function Quiz({ course, setCourse, onOpenLesson }: QuizProps) {
  const { current } = course;
  const { questions } = lessonOf(course);
  const { answers, isChecked } = progressIn(course);
  const isPassed = hasPassed(course, current);
  const next = nextLessonOf(course);
  const canGoOn = isPassed && next !== null;

  function answerQuestion(question: number, choice: number) {
    setCourse((latest) => withAnswer(latest, question, choice));
  }

  return (
    <section
      aria-label='Quiz'
      className='bg-card hairline-ring ring-border flex flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'
    >
      <h2 className='text-sm font-medium'>Quiz, 2 questions</h2>
      <div className='flex flex-col gap-5 @4xl:flex-row'>
        {questions.map((question, place) => (
          <QuestionCard
            key={`${current}-${place}`}
            question={question}
            answer={answers[place]}
            isChecked={isChecked}
            onAnswer={(choice) => answerQuestion(place, choice)}
          />
        ))}
      </div>
      <div className='flex flex-wrap items-center gap-2'>
        {!isChecked && (
          <Button
            variant='outline'
            disabled={!canCheck(course)}
            onClick={() => setCourse(withCheck)}
          >
            Check my answers
          </Button>
        )}
        {isChecked && (
          <>
            <p className='mr-auto text-[13px] font-medium'>
              {resultOf(scoreOf(course, current))}
            </p>
            {!isPassed && (
              <Button variant='outline' onClick={() => setCourse(withRetry)}>
                <RotateCcwIcon />
                Try again
              </Button>
            )}
            {canGoOn && (
              <Button onClick={() => onOpenLesson(next)}>
                Next lesson
                <ArrowRightIcon />
              </Button>
            )}
          </>
        )}
      </div>
    </section>
  );
}

'use client';

import { useState } from 'react';

import {
  ArrowLeftIcon,
  CheckIcon,
  FeatherIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { StepSwap, SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import {
  CREATE_MS,
  DONE,
  headlineProblemOf,
  LAST_STEP,
  PRODUCT_NAME,
  STEP_COUNT,
  STEPS,
  TOPIC_LIMIT,
  TOPICS,
} from './data';
import {
  BrandLine,
  StepTitle,
  TextField,
  useDelay,
  useField,
  usePageFocus,
} from './parts';
import { PasswordField, RuleList } from './password-field';
import { ProfileCard } from './profile-card';
import { emailProblemOf, passwordProblemOf, requiredProblemOf } from './rules';

function submitLabelOf(step: number) {
  if (step === LAST_STEP) {
    return 'Create account';
  }
  return 'Continue';
}

type ProgressProps = {
  step: number;
};

function Progress({ step }: ProgressProps) {
  const position = Math.min(step + 1, STEP_COUNT);
  const name = STEPS[step]?.name ?? 'Done';
  const text = `Step ${position} of ${STEP_COUNT}, ${name}`;

  return (
    <div className='flex flex-col gap-2'>
      <div
        role='progressbar'
        aria-label='Sign-up progress'
        aria-valuemin={1}
        aria-valuemax={STEP_COUNT}
        aria-valuenow={position}
        aria-valuetext={text}
        className='grid grid-cols-4 gap-1.5'
      >
        {STEPS.map((info, index) => (
          <span
            key={info.key}
            className='bg-foreground/[0.08] block overflow-hidden rounded-full'
          >
            <span
              className={cn(
                'bg-primary block h-1 origin-left rounded-full transition-[scale] duration-200 ease-(--ease-out-strong)',
                index > step && 'scale-x-0'
              )}
            />
          </span>
        ))}
      </div>
      <p className='text-muted-foreground text-xs tabular-nums'>{text}</p>
    </div>
  );
}

type TopicPickerProps = {
  topics: string[];
  onToggle: (topic: string) => void;
};

function TopicPicker({ topics, onToggle }: TopicPickerProps) {
  const isFull = topics.length === TOPIC_LIMIT;

  return (
    <>
      <div role='group' aria-label='Topics' className='flex flex-wrap gap-2'>
        {TOPICS.map((topic) => {
          const isChosen = topics.includes(topic);
          return (
            <button
              key={topic}
              type='button'
              aria-pressed={isChosen}
              disabled={isFull && !isChosen}
              onClick={() => onToggle(topic)}
              className='hairline-ring ring-foreground/12 bg-card text-muted-foreground hover:text-foreground aria-pressed:bg-primary/[0.08] aria-pressed:text-primary-ink aria-pressed:ring-primary/40 focus-visible:ring-ring/25 flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-[background-color,color,scale,opacity] duration-150 outline-none focus-visible:ring-[3px] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 motion-reduce:active:scale-100'
            >
              {isChosen && <CheckIcon className='size-3.5' />}
              {topic}
            </button>
          );
        })}
      </div>
      <p
        aria-live='polite'
        className='text-muted-foreground text-xs tabular-nums'
      >
        {`${topics.length} of ${TOPIC_LIMIT} picked`}
      </p>
    </>
  );
}

type ReviewRowProps = {
  label: string;
  value: string;
  onEdit: () => void;
};

function ReviewRow({ label, value, onEdit }: ReviewRowProps) {
  return (
    <div className='flex items-center gap-3 py-2.5'>
      <div className='min-w-0 flex-1'>
        <dt className='text-muted-foreground text-xs'>{label}</dt>
        <dd className='truncate text-[13px] font-medium'>{value}</dd>
      </div>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        aria-label={`Edit ${label}`}
        onClick={onEdit}
      >
        Edit
      </Button>
    </div>
  );
}

export default function Auth09() {
  const [step, setStep] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [topics, setTopics] = useState<string[]>([]);
  const email = useField();
  const password = useField();
  const name = useField();
  const headline = useField();
  const { focusProblem } = usePageFocus();
  const info = STEPS.at(step);
  const stepKey = info?.key ?? 'done';
  const shownHeadline = headline.value.trim() || 'Left empty';
  const shownTopics = topics.join(', ') || 'None picked';

  useDelay(isCreating, CREATE_MS, () => {
    setIsCreating(false);
    setStep(DONE);
  });

  function goTo(next: number) {
    setHasMoved(true);
    setStep(next);
  }

  function hasAccountProblem() {
    const emailProblem = emailProblemOf(email.value);
    const passwordProblem = passwordProblemOf(password.value);
    email.setError(emailProblem);
    password.setError(passwordProblem);
    return emailProblem !== null || passwordProblem !== null;
  }

  function hasProfileProblem() {
    const nameProblem = requiredProblemOf(name.value, 'Enter your name');
    const headlineProblem = headlineProblemOf(headline.value);
    name.setError(nameProblem);
    headline.setError(headlineProblem);
    return nameProblem !== null || headlineProblem !== null;
  }

  function hasProblem() {
    if (step === 0) {
      return hasAccountProblem();
    }
    if (step === 1) {
      return hasProfileProblem();
    }
    return false;
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isCreating) {
      return;
    }
    if (hasProblem()) {
      focusProblem();
      return;
    }
    if (step === LAST_STEP) {
      setIsCreating(true);
      return;
    }
    goTo(step + 1);
  }

  function toggleTopic(topic: string) {
    if (topics.includes(topic)) {
      setTopics(topics.filter((chosen) => chosen !== topic));
      return;
    }
    setTopics([...topics, topic]);
  }

  function startAgain() {
    email.change('');
    password.change('');
    name.change('');
    headline.change('');
    setTopics([]);
    setStep(0);
  }

  return (
    <div
      data-auth-page='true'
      className='bg-background text-foreground grid min-h-dvh w-full lg:grid-cols-[minmax(0,1fr)_26rem]'
    >
      <main className='flex min-w-0 flex-col gap-10 px-5 py-6 sm:px-10'>
        <BrandLine name={PRODUCT_NAME}>
          <FeatherIcon className='size-4' />
        </BrandLine>
        <div className='mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8'>
          <Progress step={step} />
          <AnimatedSize contentClassName='relative'>
            <StepSwap stepKey={stepKey}>
              {info && (
                <>
                  <StepTitle title={info.title} takesFocus={hasMoved}>
                    {info.line}
                  </StepTitle>
                  <form
                    noValidate
                    onSubmit={submit}
                    className='flex flex-col gap-5'
                  >
                    {info.key === 'account' && (
                      <>
                        <TextField
                          label='Email'
                          type='email'
                          autoComplete='email'
                          placeholder='name@company.com'
                          field={email}
                        />
                        <PasswordField
                          label='Choose a password'
                          autoComplete='new-password'
                          field={password}
                        />
                        <RuleList password={password.value} />
                      </>
                    )}
                    {info.key === 'profile' && (
                      <>
                        <TextField
                          label='Your name'
                          autoComplete='name'
                          placeholder='Oriane Veldt'
                          field={name}
                        />
                        <TextField
                          label='One line about you'
                          placeholder='Makes boxes out of old maps'
                          hint='Optional, up to 60 characters.'
                          field={headline}
                        />
                      </>
                    )}
                    {info.key === 'topics' && (
                      <TopicPicker topics={topics} onToggle={toggleTopic} />
                    )}
                    {info.key === 'review' && (
                      <dl className='hairline-divide-y divide-border bg-card hairline-ring ring-border rounded-xl px-4 py-1'>
                        <ReviewRow
                          label='Email'
                          value={email.value.trim()}
                          onEdit={() => goTo(0)}
                        />
                        <ReviewRow
                          label='Name'
                          value={name.value.trim()}
                          onEdit={() => goTo(1)}
                        />
                        <ReviewRow
                          label='One line'
                          value={shownHeadline}
                          onEdit={() => goTo(1)}
                        />
                        <ReviewRow
                          label='Topics'
                          value={shownTopics}
                          onEdit={() => goTo(2)}
                        />
                      </dl>
                    )}
                    <div className='flex gap-2'>
                      {step > 0 && (
                        <Button
                          type='button'
                          variant='outline'
                          size='lg'
                          disabled={isCreating}
                          onClick={() => goTo(step - 1)}
                        >
                          <ArrowLeftIcon />
                          Back
                        </Button>
                      )}
                      <SubmitButton
                        label={submitLabelOf(step)}
                        workingLabel='Creating account'
                        isWorking={isCreating}
                        className='min-w-0 flex-1'
                      />
                    </div>
                  </form>
                </>
              )}
              {!info && (
                <>
                  <StatusOrb tone='success' />
                  <StepTitle title={`Welcome, ${name.value.trim()}`} takesFocus>
                    Your profile is live. Confirm your email within a week to
                    keep posting.
                  </StepTitle>
                  <Button
                    variant='outline'
                    size='lg'
                    onClick={startAgain}
                    className='w-full'
                  >
                    Create another account
                  </Button>
                </>
              )}
            </StepSwap>
          </AnimatedSize>
        </div>
      </main>
      <aside
        aria-label='Your profile card'
        className='bg-sidebar flex flex-col items-center justify-center gap-4 px-5 py-10'
      >
        <ProfileCard
          name={name.value}
          headline={headline.value}
          topics={topics}
        />
        <p className='text-muted-foreground text-xs'>
          How members will see you
        </p>
      </aside>
    </div>
  );
}

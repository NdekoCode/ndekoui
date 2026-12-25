'use client';

import { useState } from 'react';

import { usePrefersReducedMotion } from '@/registry/ndeko/hooks/use-prefers-reduced-motion';
import { BotIcon, HandIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  ErrorPresence,
  StepSwap,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field } from '@/registry/ndeko/ui/field';

import { DoneStep } from './_parts/done-step';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const HOLD_MS = 2000;

const HOLD_KEYS = [' ', 'Enter'];

const EARLY = 'Almost. Keep holding until the button is full';

const ANSWERS = ['Harbor', 'Heron', 'Hammer'];

const RIGHT_ANSWER = 'Heron';

const HOLD_BUTTON =
  'h-12 w-full touch-manipulation select-none [-webkit-touch-callout:none]';

const FILL_LAYER =
  'bg-primary text-primary-foreground pointer-events-none absolute inset-0 flex items-center justify-center gap-2 rounded-[inherit]';

const FILL_BY_CLIP =
  '[clip-path:inset(0_100%_0_0)] transition-[clip-path] duration-200 ease-(--ease-out-strong) group-data-filled/button:[clip-path:inset(0)] group-data-filled/button:duration-2000 group-data-filled/button:ease-linear';

const FILL_BY_FADE =
  'opacity-0 transition-opacity duration-200 ease-(--ease-out-strong) group-data-filled/button:opacity-100 group-data-filled/button:duration-2000 group-data-filled/button:ease-linear';

type Step = 'hold' | 'question' | 'verified';

function fillMotionOf(shouldReduceMotion: boolean) {
  if (shouldReduceMotion) {
    return FILL_BY_FADE;
  }
  return FILL_BY_CLIP;
}

type HoldButtonProps = {
  onHeld: () => void;
  onEarly: () => void;
};

function HoldButton({ onHeld, onEarly }: HoldButtonProps) {
  const [isHolding, setIsHolding] = useState(false);
  const shouldReduceMotion = usePrefersReducedMotion();
  const fillMotion = fillMotionOf(shouldReduceMotion);

  useAfter(isHolding, HOLD_MS, () => {
    setIsHolding(false);
    onHeld();
  });

  function release() {
    if (!isHolding) {
      return;
    }
    setIsHolding(false);
    onEarly();
  }

  function pressPointer(event: React.PointerEvent) {
    if (event.button === 0) {
      setIsHolding(true);
    }
  }

  function pressKey(event: React.KeyboardEvent) {
    if (!HOLD_KEYS.includes(event.key)) {
      return;
    }
    event.preventDefault();
    if (event.repeat) {
      return;
    }
    setIsHolding(true);
  }

  function releaseKey(event: React.KeyboardEvent) {
    if (HOLD_KEYS.includes(event.key)) {
      release();
    }
  }

  return (
    <Button
      type='button'
      variant='outline'
      size='lg'
      className={HOLD_BUTTON}
      data-filled={isHolding || undefined}
      onPointerDown={pressPointer}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onKeyDown={pressKey}
      onKeyUp={releaseKey}
      onBlur={release}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span className='flex items-center justify-center gap-2'>
        <HandIcon />
        Press and hold
      </span>
      <span aria-hidden='true' className={cn(FILL_LAYER, fillMotion)}>
        <HandIcon />
        Press and hold
      </span>
    </Button>
  );
}

export default function AuthKit24() {
  const [step, setStep] = useState<Step>('hold');
  const [problem, setProblem] = useState<string | null>(null);

  function open(next: Step) {
    setProblem(null);
    setStep(next);
  }

  function pick(answer: string) {
    if (answer === RIGHT_ANSWER) {
      open('verified');
      return;
    }
    setProblem(`${answer} is not a bird. Pick another word`);
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'hold' && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <BotIcon />
                </AuthMark>
              }
              title='One quick check'
            >
              Hold the button for two seconds. A finger, a mouse, the space bar
              or Enter all work.
            </AuthHead>
            <div>
              <HoldButton
                onHeld={() => open('verified')}
                onEarly={() => setProblem(EARLY)}
              />
              <Field role='status'>
                <ErrorPresence error={problem} />
              </Field>
            </div>
            <StepAction isQuiet onAction={() => open('question')}>
              I cannot hold a button
            </StepAction>
          </>
        )}
        {step === 'question' && (
          <>
            <AuthHead title='Which one is a bird'>
              Pick one word instead of holding the button.
            </AuthHead>
            <div>
              <div
                role='group'
                aria-label='Answers'
                className='grid gap-2 sm:grid-cols-3'
              >
                {ANSWERS.map((answer) => (
                  <Button
                    key={answer}
                    type='button'
                    variant='outline'
                    size='lg'
                    onClick={() => pick(answer)}
                  >
                    {answer}
                  </Button>
                ))}
              </div>
              <Field role='status'>
                <ErrorPresence error={problem} />
              </Field>
            </div>
            <StepAction isQuiet onAction={() => open('hold')}>
              Back to the button
            </StepAction>
          </>
        )}
        {step === 'verified' && (
          <DoneStep
            title='Thank you, you are through'
            action='Check again'
            onAction={() => open('hold')}
          >
            We look at how the check was done, never at who you are.
          </DoneStep>
        )}
      </StepSwap>
    </AuthCard>
  );
}

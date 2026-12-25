'use client';

import {
  AnimatePresence,
  motion,
  type Transition,
  type Variants,
} from 'motion/react';
import { useEffect, useId, useState } from 'react';

import { usePrefersReducedMotion } from '@/registry/ndeko/hooks/use-prefers-reduced-motion';
import { LoaderCircleIcon } from '@/registry/ndeko/lib/icons';
import { EASE_OUT_STRONG } from '@/registry/ndeko/lib/motion-presets';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Button } from '@/registry/ndeko/ui/button';
import { FieldError } from '@/registry/ndeko/ui/field';

const STEP_IN: Transition = { duration: 0.2, ease: EASE_OUT_STRONG };

const STEP_OUT: Transition = { duration: 0.15, ease: EASE_OUT_STRONG };

const SWAP_TRANSITION: Transition = { duration: 0.15, ease: [0.2, 0, 0, 1] };

const STEP_VARIANTS: Variants = {
  enter: { opacity: 0, scale: 0.98, filter: 'blur(2px)' },
  visible: { opacity: 1, scale: 1, filter: 'blur(0px)', transition: STEP_IN },
  exit: { opacity: 0, scale: 0.98, filter: 'blur(2px)', transition: STEP_OUT },
};

const SWAP_VARIANTS: Variants = {
  enter: { opacity: 0, scale: 0.6, filter: 'blur(2px)' },
  visible: {
    opacity: 1,
    scale: 1,
    filter: 'blur(0px)',
    transition: SWAP_TRANSITION,
  },
  exit: {
    opacity: 0,
    scale: 0.6,
    filter: 'blur(2px)',
    transition: SWAP_TRANSITION,
  },
};

const ERROR_VARIANTS: Variants = {
  enter: { height: 0, opacity: 0 },
  visible: { height: 'auto', opacity: 1, transition: STEP_IN },
  exit: { height: 0, opacity: 0, transition: STEP_OUT },
};

const FADE_VARIANTS: Variants = {
  enter: { opacity: 0 },
  visible: { opacity: 1, transition: STEP_IN },
  exit: { opacity: 0, transition: STEP_OUT },
};

const SHELL =
  'bg-foreground/[0.035] hairline-ring ring-border w-full max-w-[25rem] min-w-0 rounded-2xl p-1';

const CARD =
  'bg-card hairline-ring ring-border rounded-xl p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:bg-[color-mix(in_oklab,var(--card),var(--foreground)_3%)]';

const FOOTER =
  'text-muted-foreground px-6 py-3 text-center text-[13px] text-pretty';

const SUBMIT = 'w-full data-working:data-disabled:opacity-100';

const HEAD = 'flex flex-col items-center gap-4 text-center';

const DIVIDER =
  'text-muted-foreground flex items-center gap-3 text-xs before:h-(--hairline) before:flex-1 before:bg-border after:h-(--hairline) after:flex-1 after:bg-border';

function useVariants(variants: Variants) {
  const shouldReduceMotion = usePrefersReducedMotion();
  if (shouldReduceMotion) {
    return FADE_VARIANTS;
  }
  return variants;
}

/** Moves the focus only when it was in the step that leaves, so a page that opens never takes it. */
function focusStepTitle(stepId: string) {
  const step = document.getElementById(stepId);
  const left = document.activeElement?.closest('[data-auth-step]');
  if (!step || !left) {
    return;
  }
  const isOtherStep = left !== step;
  const isSibling = left.parentElement === step.parentElement;
  const comesFromSibling = isOtherStep && isSibling;
  if (!comesFromSibling) {
    return;
  }
  const title = step.querySelector<HTMLElement>("h2[tabindex='-1']");
  title?.focus({ preventScroll: true });
}

type StepSwapProps = {
  /** Changing the key swaps the old step for the new one. */
  stepKey: string;
  children: React.ReactNode;
};

/** Sits in a positioned box that resizes, such as `AuthCard`, while one step gives way to the next. */
function StepSwap({ stepKey, children }: StepSwapProps) {
  const variants = useVariants(STEP_VARIANTS);
  const swapId = useId();
  const stepId = `${swapId}-${stepKey}`;

  useEffect(() => {
    const frame = requestAnimationFrame(() => focusStepTitle(stepId));
    return () => cancelAnimationFrame(frame);
  }, [stepId]);

  return (
    <AnimatePresence mode='popLayout' initial={false}>
      <motion.div
        key={stepKey}
        id={stepId}
        data-auth-step=''
        variants={variants}
        initial='enter'
        animate='visible'
        exit='exit'
        className='flex flex-col gap-6'
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

type AuthCardProps = {
  className?: string;
  footer?: React.ReactNode;
  children?: React.ReactNode;
};

function AuthCard({ className, footer, children }: AuthCardProps) {
  return (
    <div data-slot='auth-card' className={cn(SHELL, className)}>
      <div className={CARD}>
        <AnimatedSize contentClassName='relative flex flex-col gap-6'>
          {children}
        </AnimatedSize>
      </div>
      {footer && <div className={FOOTER}>{footer}</div>}
    </div>
  );
}

type AuthMarkProps = {
  children?: React.ReactNode;
};

function AuthMark({ children }: AuthMarkProps) {
  return (
    <span className='keycap-3d text-foreground flex size-11 items-center justify-center rounded-lg [&>svg]:size-5'>
      {children}
    </span>
  );
}

type AuthHeadProps = {
  mark?: React.ReactNode;
  title: string;
  className?: string;
  children?: React.ReactNode;
};

function AuthHead({ mark, title, className, children }: AuthHeadProps) {
  return (
    <div className={cn(HEAD, className)}>
      {mark}
      <div className='flex flex-col gap-1.5'>
        <h2
          tabIndex={-1}
          className='text-lg font-semibold text-balance outline-none'
        >
          {title}
        </h2>
        <div className='text-muted-foreground text-[13px] text-pretty'>
          {children}
        </div>
      </div>
    </div>
  );
}

type AuthDividerProps = {
  label: string;
};

function AuthDivider({ label }: AuthDividerProps) {
  return <div className={DIVIDER}>{label}</div>;
}

type ErrorPresenceProps = {
  error?: string | null;
};

/** Rendered inside a `Field`, so the control points to it. It grows in and folds away. */
function ErrorPresence({ error }: ErrorPresenceProps) {
  const variants = useVariants(ERROR_VARIANTS);

  return (
    <AnimatePresence initial={false}>
      {error && (
        <motion.div
          key='error'
          variants={variants}
          initial='enter'
          animate='visible'
          exit='exit'
          className='overflow-hidden'
        >
          <FieldError match className='pt-1.5'>
            {error}
          </FieldError>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function workingLabelOf(
  isWorking: boolean,
  label: string,
  workingLabel: string
) {
  if (isWorking) {
    return workingLabel;
  }
  return label;
}

type SubmitButtonProps = {
  label: string;
  workingLabel: string;
  isWorking: boolean;
  disabled?: boolean;
  className?: string;
};

function SubmitButton({
  label,
  workingLabel,
  isWorking,
  disabled = false,
  className,
}: SubmitButtonProps) {
  const variants = useVariants(SWAP_VARIANTS);
  const shownLabel = workingLabelOf(isWorking, label, workingLabel);
  const isBlocked = isWorking || disabled;

  return (
    <Button
      type='submit'
      size='lg'
      disabled={isBlocked}
      focusableWhenDisabled
      data-working={isWorking || undefined}
      className={cn(SUBMIT, className)}
    >
      <AnimatedSize
        as='span'
        axis='width'
        contentClassName='relative flex items-center gap-2'
      >
        <AnimatePresence mode='popLayout' initial={false}>
          {isWorking && (
            <motion.span
              key='spinner'
              variants={variants}
              initial='enter'
              animate='visible'
              exit='exit'
              className='flex'
            >
              <LoaderCircleIcon className='animate-spin' />
            </motion.span>
          )}
        </AnimatePresence>
        <AnimatePresence mode='popLayout' initial={false}>
          <motion.span
            key={shownLabel}
            variants={variants}
            initial='enter'
            animate='visible'
            exit='exit'
          >
            {shownLabel}
          </motion.span>
        </AnimatePresence>
      </AnimatedSize>
    </Button>
  );
}

type SwapLabelProps = {
  text: string;
};

function SwapLabel({ text }: SwapLabelProps) {
  const variants = useVariants(SWAP_VARIANTS);

  return (
    <AnimatedSize as='span' axis='width' contentClassName='relative flex'>
      <AnimatePresence mode='popLayout' initial={false}>
        <motion.span
          key={text}
          variants={variants}
          initial='enter'
          animate='visible'
          exit='exit'
          className='tabular-nums'
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </AnimatedSize>
  );
}

/** Counts down to zero, one second at a time. Setting the seconds starts it again. */
function useCountdown(initialSeconds = 0) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds === 0) {
      return;
    }
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  return [seconds, setSeconds] as const;
}

function clockOf(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const paddedSeconds = String(seconds).padStart(2, '0');
  return `${minutes}:${paddedSeconds}`;
}

export {
  AuthCard,
  AuthDivider,
  AuthHead,
  AuthMark,
  ErrorPresence,
  StepSwap,
  SubmitButton,
  SwapLabel,
  clockOf,
  useCountdown,
  type AuthCardProps,
  type AuthDividerProps,
  type AuthHeadProps,
  type AuthMarkProps,
  type ErrorPresenceProps,
  type StepSwapProps,
  type SubmitButtonProps,
  type SwapLabelProps,
};

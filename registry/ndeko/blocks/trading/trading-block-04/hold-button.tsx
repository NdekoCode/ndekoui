'use client';

import { useEffect, useEffectEvent, useState, type KeyboardEvent } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

const HOLD_MS = 1200;

const HOLD =
  'relative w-full touch-none overflow-hidden select-none [-webkit-touch-callout:none]';

const FILL =
  'absolute inset-0 bg-primary-foreground/25 [clip-path:inset(0_100%_0_0)] transition-[clip-path] duration-200 ease-(--ease-out-strong) motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:[clip-path:none]';

const FILL_HOLDING =
  '[clip-path:inset(0_0_0_0)] duration-[1200ms] ease-linear motion-reduce:opacity-100';

type HoldButtonProps = {
  label: string;
  disabled?: boolean;
  onComplete: () => void;
};

export function HoldButton({ label, disabled, onComplete }: HoldButtonProps) {
  const [isHolding, setIsHolding] = useState(false);

  const complete = useEffectEvent(() => {
    setIsHolding(false);
    // NOTE: a price move can disable the button in the middle of a hold.
    if (!disabled) {
      onComplete();
    }
  });

  useEffect(() => {
    if (!isHolding) {
      return;
    }
    const timer = setTimeout(() => complete(), HOLD_MS);
    return () => clearTimeout(timer);
  }, [isHolding]);

  function start() {
    setIsHolding(true);
  }

  function stop() {
    setIsHolding(false);
  }

  function pressKey(event: KeyboardEvent<HTMLElement>) {
    const isHoldKey = event.key === 'Enter' || event.key === ' ';
    if (!isHoldKey) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      start();
    }
  }

  return (
    <Button
      type='button'
      size='lg'
      disabled={disabled}
      className={HOLD}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={pressKey}
      onKeyUp={stop}
      onBlur={stop}
      onContextMenu={(event) => event.preventDefault()}
    >
      <span
        aria-hidden='true'
        className={cn(FILL, isHolding && FILL_HOLDING)}
      />
      <span className='relative'>
        {isHolding && 'Keep holding'}
        {!isHolding && label}
      </span>
    </Button>
  );
}

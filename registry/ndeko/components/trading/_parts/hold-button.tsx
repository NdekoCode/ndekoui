'use client';

import {
  useEffect,
  useEffectEvent,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

const HOLD_MS = 1200;

const HOLD =
  'relative w-full touch-none overflow-hidden select-none [-webkit-touch-callout:none]';

const FILL =
  'absolute inset-0 bg-primary-foreground/25 [clip-path:inset(0_100%_0_0)] transition-[clip-path] duration-200 ease-(--ease-out-strong) motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:[clip-path:none]';

const FILL_HOLDING =
  '[clip-path:inset(0_0_0_0)] duration-[1200ms] ease-linear motion-reduce:opacity-100';

const HOLD_KEYS = ['Enter', ' '];

function shownLabelOf(isHolding: boolean, label: string) {
  if (isHolding) {
    return 'Keep holding';
  }
  return label;
}

function preventMenu(event: MouseEvent) {
  event.preventDefault();
}

type HoldButtonProps = {
  label: string;
  onComplete: () => void;
};

export function HoldButton({ label, onComplete }: HoldButtonProps) {
  const [isHolding, setIsHolding] = useState(false);

  const complete = useEffectEvent(() => {
    setIsHolding(false);
    onComplete();
  });

  useEffect(() => {
    if (!isHolding) {
      return;
    }
    const timer = setTimeout(() => complete(), HOLD_MS);
    return () => clearTimeout(timer);
  }, [isHolding]);

  const start = () => setIsHolding(true);

  const stop = () => setIsHolding(false);

  const pressKey = (event: KeyboardEvent) => {
    if (!HOLD_KEYS.includes(event.key)) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      start();
    }
  };

  return (
    <Button
      type='button'
      size='lg'
      className={HOLD}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={pressKey}
      onKeyUp={stop}
      onBlur={stop}
      onContextMenu={preventMenu}
    >
      <span
        aria-hidden='true'
        className={cn(FILL, isHolding && FILL_HOLDING)}
      />
      <span className='relative'>{shownLabelOf(isHolding, label)}</span>
    </Button>
  );
}

'use client';

import { useState } from 'react';

import { StarIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

type RatingStep = 'full' | 'half';

type RatingSize = 'sm' | 'default' | 'lg';

type RatingProps = {
  label: string;
  value?: number;
  defaultValue?: number;
  max?: number;
  step?: RatingStep;
  size?: RatingSize;
  readOnly?: boolean;
  disabled?: boolean;
  onValueChange?: (value: number) => void;
  className?: string;
};

type StarProps = {
  position: number;
  shown: number;
  size: RatingSize;
  isRaised?: boolean;
  children?: React.ReactNode;
};

const ROOT =
  'relative inline-flex w-fit shrink-0 items-center rounded-md outline-none';

const INTERACTIVE =
  'focus-visible:ring-ring/25 cursor-pointer touch-manipulation select-none focus-visible:ring-[3px]';

const DISABLED = 'pointer-events-none opacity-50';

const STAR =
  'relative inline-flex shrink-0 px-0.5 transition-[scale] duration-150 ease-(--ease-out-strong) motion-reduce:transition-none';

const STAR_RAISED = 'scale-110 motion-reduce:scale-100';

const STAR_BASE = 'text-foreground/15 size-full';

const STAR_FILL = 'text-warning absolute inset-0 px-0.5';

const STAR_SIZES: Record<RatingSize, string> = {
  sm: 'h-4 w-5',
  default: 'h-5 w-6',
  lg: 'h-8 w-9',
};

const STEP_AMOUNTS: Record<RatingStep, number> = { full: 1, half: 0.5 };

const STEP_HITS: Record<RatingStep, { share: number; className: string }[]> = {
  full: [{ share: 1, className: 'absolute inset-0' }],
  half: [
    { share: 0.5, className: 'absolute inset-y-0 left-0 w-1/2' },
    { share: 1, className: 'absolute inset-y-0 right-0 w-1/2' },
  ],
};

function clamp(value: number, min: number, max: number) {
  const raised = Math.max(value, min);
  return Math.min(raised, max);
}

function ratingTextOf(value: number, max: number) {
  if (value <= 0) {
    return 'Not rated';
  }
  const shown = Math.round(value * 10) / 10;
  return `${shown} out of ${max}`;
}

function clipOf(shown: number, position: number) {
  const share = clamp(shown - position, 0, 1);
  const hidden = (1 - share) * 100;
  return `inset(0 ${hidden}% 0 0)`;
}

function movedRatingOf(key: string, value: number, step: number, max: number) {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return value + step;
    case 'ArrowLeft':
    case 'ArrowDown':
      return value - step;
    case 'Home':
      return 0;
    case 'End':
      return max;
  }
  const isDigit = /^\d$/.test(key);
  if (isDigit) {
    return Number(key);
  }
  return null;
}

function chosenOf(current: number, picked: number) {
  if (current === picked) {
    return 0;
  }
  return picked;
}

function isRaisedAt(preview: number | null, position: number) {
  if (preview === null) {
    return false;
  }
  return Math.ceil(preview) === position + 1;
}

function Star({ position, shown, size, isRaised, children }: StarProps) {
  return (
    <span
      aria-hidden='true'
      className={cn(STAR, STAR_SIZES[size], isRaised && STAR_RAISED)}
    >
      <StarIcon fill='currentColor' className={STAR_BASE} />
      <span className={STAR_FILL} style={{ clipPath: clipOf(shown, position) }}>
        <StarIcon fill='currentColor' className='size-full' />
      </span>
      {children}
    </span>
  );
}

function Rating({
  label,
  value,
  defaultValue = 0,
  max = 5,
  step = 'full',
  size = 'default',
  readOnly = false,
  disabled = false,
  onValueChange,
  className,
}: RatingProps) {
  const [ownValue, setOwnValue] = useState(defaultValue);
  const [preview, setPreview] = useState<number | null>(null);
  const current = value ?? ownValue;
  const text = ratingTextOf(current, max);
  const positions = Array.from({ length: max }, (_, position) => position);

  if (readOnly) {
    return (
      <span
        role='img'
        aria-label={`${label}: ${text}`}
        className={cn(ROOT, className)}
      >
        {positions.map((position) => (
          <Star
            key={position}
            position={position}
            shown={current}
            size={size}
          />
        ))}
      </span>
    );
  }

  const commit = (next: number) => {
    setOwnValue(next);
    onValueChange?.(next);
  };

  const pressKey = (event: React.KeyboardEvent) => {
    const moved = movedRatingOf(event.key, current, STEP_AMOUNTS[step], max);
    if (moved === null) {
      return;
    }
    event.preventDefault();
    commit(clamp(moved, 0, max));
  };

  const pick = (picked: number) => {
    setPreview(null);
    commit(chosenOf(current, picked));
  };

  return (
    <span
      role='slider'
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={current}
      aria-valuetext={text}
      aria-disabled={disabled}
      className={cn(ROOT, INTERACTIVE, disabled && DISABLED, className)}
      onKeyDown={pressKey}
      onPointerLeave={() => setPreview(null)}
    >
      {positions.map((position) => (
        <Star
          key={position}
          position={position}
          shown={preview ?? current}
          size={size}
          isRaised={isRaisedAt(preview, position)}
        >
          {STEP_HITS[step].map((hit) => (
            <span
              key={hit.share}
              className={hit.className}
              onPointerEnter={() => setPreview(position + hit.share)}
              onClick={() => pick(position + hit.share)}
            />
          ))}
        </Star>
      ))}
    </span>
  );
}

export {
  Rating,
  ratingTextOf,
  type RatingProps,
  type RatingSize,
  type RatingStep,
};

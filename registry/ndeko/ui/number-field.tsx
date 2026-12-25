'use client';

import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field';
import { motion, type PanInfo } from 'motion/react';
import { useRef, useState } from 'react';

import { MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { CONTROL_RECIPE } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import { Field, FieldDescription, FieldLabel } from '@/registry/ndeko/ui/field';

type NumberFormatOptions = Intl.NumberFormatOptions;

type NumberFieldProps = {
  label: string;
  description?: string;
  error?: string;
  /** `null` is an empty field. Leave it out to let the field keep its own value. */
  value?: number | null;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  format?: NumberFormatOptions;
  disabled?: boolean;
  onValueChange?: (value: number | null) => void;
  className?: string;
};

const GROUP =
  'flex h-8 items-stretch overflow-hidden data-disabled:pointer-events-none data-disabled:opacity-50';

const GROUP_FOCUS =
  'focus-within:border-foreground/30 focus-within:ring-ring/25 dark:focus-within:border-foreground/25 focus-within:ring-[3px]';

const STEP_BUTTON =
  'text-muted-foreground hover:bg-foreground/[0.03] hover:text-foreground flex aspect-square h-full shrink-0 cursor-pointer items-center justify-center outline-none transition-colors select-none active:bg-foreground/[0.06] data-disabled:pointer-events-none data-disabled:opacity-50';

const SEPARATOR =
  'bg-foreground/12 dark:bg-foreground/15 w-(--hairline) shrink-0';

const INPUT =
  'h-full min-w-0 flex-1 bg-transparent px-2.5 text-center tabular-nums outline-none';

const SCRUB =
  'cursor-ew-resize touch-none select-none decoration-foreground/30 decoration-dotted underline-offset-4 hover:underline';

const ERROR =
  'text-destructive-ink text-xs transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:-translate-y-0.5 starting:opacity-0 motion-reduce:transition-none';

const PIXELS_PER_STEP = 4;

const PRECISION = 1_000_000;

function within(value: number, min = -Infinity, max = Infinity) {
  const raised = Math.max(value, min);
  return Math.min(raised, max);
}

function scrubbedOf(start: number, offset: number, step: number) {
  const steps = Math.round(offset / PIXELS_PER_STEP);
  const moved = start + steps * step;
  return Math.round(moved * PRECISION) / PRECISION;
}

function NumberField({
  label,
  description,
  error,
  value,
  defaultValue = 0,
  min,
  max,
  step = 1,
  format,
  disabled = false,
  onValueChange,
  className,
}: NumberFieldProps) {
  const [ownValue, setOwnValue] = useState<number | null>(defaultValue);
  const scrub = useRef<{ start: number; latest: number | null }>({
    start: 0,
    latest: null,
  });
  const isControlled = value !== undefined;
  const current = isControlled ? value : ownValue;
  const hasError = Boolean(error);

  const commit = (next: number | null) => {
    setOwnValue(next);
    onValueChange?.(next);
  };

  const startScrub = () => {
    scrub.current = { start: current ?? min ?? 0, latest: current };
  };

  const moveScrub = (_event: PointerEvent, info: PanInfo) => {
    if (disabled) {
      return;
    }
    const scrubbed = scrubbedOf(scrub.current.start, info.offset.x, step);
    const next = within(scrubbed, min, max);
    if (next === scrub.current.latest) {
      return;
    }
    scrub.current.latest = next;
    commit(next);
  };

  return (
    <Field className={className} disabled={disabled} invalid={hasError}>
      <FieldLabel>
        <motion.span
          className={SCRUB}
          onPanStart={startScrub}
          onPan={moveScrub}
        >
          {label}
        </motion.span>
      </FieldLabel>
      <NumberFieldPrimitive.Root
        locale='en-US'
        value={current}
        min={min}
        max={max}
        step={step}
        format={format}
        onValueChange={(next) => commit(next)}
      >
        <NumberFieldPrimitive.Group
          className={cn(CONTROL_RECIPE, GROUP, GROUP_FOCUS)}
        >
          <NumberFieldPrimitive.Decrement
            className={STEP_BUTTON}
            aria-label={`Decrease ${label}`}
          >
            <MinusIcon className='size-4' />
          </NumberFieldPrimitive.Decrement>
          <span aria-hidden='true' className={SEPARATOR} />
          <NumberFieldPrimitive.Input className={INPUT} />
          <span aria-hidden='true' className={SEPARATOR} />
          <NumberFieldPrimitive.Increment
            className={STEP_BUTTON}
            aria-label={`Increase ${label}`}
          >
            <PlusIcon className='size-4' />
          </NumberFieldPrimitive.Increment>
        </NumberFieldPrimitive.Group>
      </NumberFieldPrimitive.Root>
      {description && <FieldDescription>{description}</FieldDescription>}
      {hasError && (
        <p role='alert' className={ERROR}>
          {error}
        </p>
      )}
    </Field>
  );
}

export { NumberField, type NumberFieldProps, type NumberFormatOptions };

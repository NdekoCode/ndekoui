'use client';

import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react';

import { EraserIcon, UndoIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

const PAD_WIDTH = 1000;

const PAD_HEIGHT = 400;

const VIEW_BOX = '0 0 1000 400';

const NEAREST = 4;

const DEFAULT_WEIGHT = 2.5;

const FRAME =
  'bg-card hairline-ring ring-foreground/15 relative w-full overflow-hidden rounded-lg shadow-[0_1px_2px_rgb(0_0_0/0.05)] transition-shadow duration-150 focus-within:ring-[3px] focus-within:ring-ring/25 data-invalid:ring-destructive/50 data-disabled:opacity-60';

const SURFACE =
  'relative aspect-[5/2] w-full cursor-crosshair touch-none outline-none select-none data-disabled:pointer-events-none';

const LINE =
  'pointer-events-none absolute inset-x-[8%] bottom-[24%] h-(--hairline) bg-foreground/20';

const HINT =
  'text-muted-foreground pointer-events-none absolute inset-x-0 bottom-[30%] px-4 text-center text-[13px] transition-opacity duration-150 data-hidden:opacity-0';

const INK = 'pointer-events-none absolute inset-0 size-full';

const TOOLS =
  'absolute top-1.5 right-1.5 flex gap-1 transition-opacity duration-150 data-hidden:pointer-events-none data-hidden:opacity-0';

export type StrokePoint = {
  x: number;
  y: number;
};

export type Stroke = StrokePoint[];

function clamped(value: number, highest: number) {
  const atLeastZero = Math.max(value, 0);
  return Math.min(atLeastZero, highest);
}

function pointOf(event: PointerEvent<HTMLElement>): StrokePoint {
  const box = event.currentTarget.getBoundingClientRect();
  const across = (event.clientX - box.left) / box.width;
  const down = (event.clientY - box.top) / box.height;
  return {
    x: clamped(across * PAD_WIDTH, PAD_WIDTH),
    y: clamped(down * PAD_HEIGHT, PAD_HEIGHT),
  };
}

function isFarEnough(stroke: Stroke, next: StrokePoint) {
  const last = stroke.at(-1);
  if (!last) {
    return true;
  }
  const distance = Math.hypot(next.x - last.x, next.y - last.y);
  return distance >= NEAREST;
}

function middleOf(first: StrokePoint, second: StrokePoint): StrokePoint {
  return {
    x: (first.x + second.x) / 2,
    y: (first.y + second.y) / 2,
  };
}

function placeOf(point: StrokePoint) {
  return `${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
}

export function strokePath(stroke: Stroke) {
  const [first, ...others] = stroke;
  if (!first) {
    return '';
  }
  const start = `M${placeOf(first)}`;
  const last = others.at(-1);
  if (!last) {
    return `${start}l0.1 0`;
  }
  const bends = others.slice(0, -1);
  const curves = bends.map((bend, index) => {
    const end = middleOf(bend, others[index + 1]);
    return `Q${placeOf(bend)} ${placeOf(end)}`;
  });
  return `${start}${curves.join('')}L${placeOf(last)}`;
}

/** The signature as an SVG document, to save as a file. `ink` is a colour. */
export function signatureSvg(strokes: Stroke[], ink: string) {
  const paths = strokes.map((stroke) => `<path d="${strokePath(stroke)}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW_BOX}" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${paths.join('')}</svg>`;
}

function undoLabelOf(count: number) {
  if (count === 1) {
    return 'Undo the only stroke';
  }
  return 'Undo the last stroke';
}

export type SignatureInkProps = {
  strokes: Stroke[];
  /** The width of the line in pixels, whatever the size of the drawing. */
  weight?: number;
  className?: string;
};

export function SignatureInk({
  strokes,
  weight = DEFAULT_WEIGHT,
  className,
}: SignatureInkProps) {
  return (
    <svg
      viewBox={VIEW_BOX}
      aria-hidden='true'
      className={cn('text-foreground', className)}
    >
      {strokes.map((stroke, index) => (
        <path
          key={index}
          d={strokePath(stroke)}
          fill='none'
          stroke='currentColor'
          strokeWidth={weight}
          strokeLinecap='round'
          strokeLinejoin='round'
          vectorEffect='non-scaling-stroke'
        />
      ))}
    </svg>
  );
}

export type SignaturePadProps = {
  strokes: Stroke[];
  onStrokesChange: (strokes: Stroke[]) => void;
  label?: string;
  hint?: string;
  weight?: number;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
};

export function SignaturePad({
  strokes,
  onStrokesChange,
  label = 'Signature',
  hint = 'Draw your signature above the line',
  weight = DEFAULT_WEIGHT,
  disabled = false,
  invalid = false,
  className,
}: SignaturePadProps) {
  const [held, setHeld] = useState<Stroke | null>(null);
  // NOTE: several moves can arrive before a render, so the handlers read the stroke from here.
  const heldRef = useRef<Stroke | null>(null);
  const count = strokes.length;
  const hasStrokes = count > 0;
  const isDrawing = held !== null;
  const isInked = hasStrokes || isDrawing;
  const isLocked = disabled || !hasStrokes;
  const shown = [...strokes];
  if (held) {
    shown.push(held);
  }

  function hold(stroke: Stroke | null) {
    heldRef.current = stroke;
    setHeld(stroke);
  }

  function press(event: PointerEvent<HTMLDivElement>) {
    const isPrimary = event.button === 0;
    if (!isPrimary) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    hold([pointOf(event)]);
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    const stroke = heldRef.current;
    if (!stroke) {
      return;
    }
    const point = pointOf(event);
    if (isFarEnough(stroke, point)) {
      hold([...stroke, point]);
    }
  }

  function finish() {
    const stroke = heldRef.current;
    if (!stroke) {
      return;
    }
    hold(null);
    onStrokesChange([...strokes, stroke]);
  }

  function undo() {
    onStrokesChange(strokes.slice(0, -1));
  }

  function pressKey(event: KeyboardEvent<HTMLDivElement>) {
    const hasCommand = event.ctrlKey || event.metaKey;
    const isUndo = hasCommand && event.key === 'z';
    if (isUndo) {
      event.preventDefault();
      undo();
    }
  }

  return (
    <div
      data-slot='signature-pad'
      role='group'
      aria-label={label}
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
      className={cn(FRAME, className)}
      onKeyDown={pressKey}
    >
      <div
        data-slot='signature-surface'
        data-disabled={disabled || undefined}
        className={SURFACE}
        onPointerDown={press}
        onPointerMove={follow}
        onPointerUp={finish}
        onPointerCancel={finish}
      >
        <span className={LINE} />
        <span className={HINT} data-hidden={isInked || undefined}>
          {hint}
        </span>
        <SignatureInk strokes={shown} weight={weight} className={INK} />
      </div>
      <div className={TOOLS} data-hidden={!hasStrokes || undefined}>
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          disabled={isLocked}
          aria-label={undoLabelOf(count)}
          onClick={undo}
        >
          <UndoIcon />
        </Button>
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          disabled={isLocked}
          aria-label='Clear the signature'
          onClick={() => onStrokesChange([])}
        >
          <EraserIcon />
        </Button>
      </div>
    </div>
  );
}

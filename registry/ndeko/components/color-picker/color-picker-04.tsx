'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

import { ArrowLeftRightIcon, Trash2Icon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Color, ColorPicker } from '@/registry/ndeko/ui/color-picker';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Slider } from '@/registry/ndeko/ui/slider';

import { CARD, colorOf } from './_parts/surface';

const MOST_STOPS = 6;

const FEWEST_STOPS = 2;

const TRACK =
  'hairline-ring ring-foreground/15 relative h-7 cursor-copy touch-none rounded-md';

const HANDLE =
  'absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.3),0_1px_3px_rgb(0_0_0/0.3)] outline-none transition-[scale] duration-150 active:scale-110 active:cursor-grabbing focus-visible:ring-[3px] focus-visible:ring-ring/60 data-active:scale-125 motion-reduce:transition-none';

type Stop = {
  id: number;
  /** Place on the bar, from 0 to 100. */
  at: number;
  color: Color;
};

type Kind = 'linear' | 'radial';

const FIRST_STOPS: Stop[] = [
  { id: 1, at: 0, color: colorOf('#0C4A6E') },
  { id: 2, at: 55, color: colorOf('#D97706') },
  { id: 3, at: 100, color: colorOf('#FED7AA') },
];

const KINDS: Segment<Kind>[] = [
  { value: 'linear', label: 'Linear' },
  { value: 'radial', label: 'Radial' },
];

const STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowDown: -1,
  ArrowRight: 1,
  ArrowUp: 1,
  PageDown: -10,
  PageUp: 10,
};

function clampedAt(at: number) {
  const atLeastZero = Math.max(at, 0);
  return Math.min(atLeastZero, 100);
}

function ordered(stops: readonly Stop[]) {
  return stops.toSorted((first, second) => first.at - second.at);
}

function gradientOf(kind: Kind, angle: number, stops: readonly Stop[]) {
  const texts = ordered(stops).map(
    (stop) => `${stop.color.css()} ${Math.round(stop.at)}%`
  );
  const list = texts.join(', ');
  if (kind === 'radial') {
    return `radial-gradient(circle at center, ${list})`;
  }
  return `linear-gradient(${Math.round(angle)}deg, ${list})`;
}

function mixed(first: Color, second: Color, share: number) {
  const from = first.rgb();
  const to = second.rgb();
  const [red, green, blue] = from.map((start, index) => {
    const distance = to[index] - start;
    return Math.round(start + distance * share);
  });
  return Color.fromRgb(red, green, blue);
}

function colorAt(stops: readonly Stop[], at: number) {
  const inOrder = ordered(stops);
  const before = inOrder.findLast((stop) => stop.at <= at);
  const after = inOrder.find((stop) => stop.at >= at);
  if (before && after) {
    const gap = Math.max(after.at - before.at, 0.01);
    return mixed(before.color, after.color, (at - before.at) / gap);
  }
  const only = before ?? after;
  return only?.color ?? colorOf('#000000');
}

type StopHandleProps = {
  stop: Stop;
  isActive: boolean;
  onActivate: () => void;
  onMove: (at: number) => void;
  onRemove: () => void;
};

function StopHandle({
  stop,
  isActive,
  onActivate,
  onMove,
  onRemove,
}: StopHandleProps) {
  const grabbed = useRef({ pointer: 0, at: 0 });

  function grab(event: PointerEvent<HTMLDivElement>) {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    grabbed.current = { pointer: event.clientX, at: stop.at };
    onActivate();
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    const handle = event.currentTarget;
    const track = handle.parentElement;
    if (!track || !handle.hasPointerCapture(event.pointerId)) {
      return;
    }
    const distance = event.clientX - grabbed.current.pointer;
    const share = distance / track.offsetWidth;
    onMove(grabbed.current.at + share * 100);
  }

  function pressKey(event: KeyboardEvent) {
    const isRemoval = event.key === 'Delete' || event.key === 'Backspace';
    if (isRemoval) {
      event.preventDefault();
      onRemove();
      return;
    }
    const step = STEPS[event.key];
    if (step === undefined) {
      return;
    }
    event.preventDefault();
    onMove(stop.at + step);
  }

  return (
    <div
      data-stop-handle='true'
      role='slider'
      tabIndex={0}
      aria-label={`Stop ${stop.color.hex()}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(stop.at)}
      className={HANDLE}
      style={{
        left: `${stop.at.toFixed(2)}%`,
        background: stop.color.css(),
      }}
      data-active={isActive || undefined}
      onFocus={onActivate}
      onPointerDown={grab}
      onPointerMove={follow}
      onKeyDown={pressKey}
    />
  );
}

export default function ColorPicker04() {
  const [stops, setStops] = useState(FIRST_STOPS);
  const [active, setActive] = useState(2);
  const [kind, setKind] = useState<Kind>('linear');
  const [angle, setAngle] = useState(120);
  const gradient = gradientOf(kind, angle, stops);
  const bar = gradientOf('linear', 90, stops);
  const current = stops.find((stop) => stop.id === active);

  function change(id: number, next: Partial<Stop>) {
    const changed = stops.map((stop) => {
      if (stop.id !== id) {
        return stop;
      }
      return { ...stop, ...next };
    });
    setStops(changed);
  }

  function add(event: PointerEvent<HTMLDivElement>) {
    const isPrimary = event.button === 0;
    const isFull = stops.length >= MOST_STOPS;
    if (!isPrimary || isFull) {
      return;
    }
    const share = event.nativeEvent.offsetX / event.currentTarget.offsetWidth;
    const at = clampedAt(share * 100);
    const id = Math.max(...stops.map((stop) => stop.id)) + 1;
    setStops([...stops, { id, at, color: colorAt(stops, at) }]);
    setActive(id);
  }

  function remove() {
    if (stops.length <= FEWEST_STOPS) {
      return;
    }
    const kept = stops.filter((stop) => stop.id !== active);
    setStops(kept);
    setActive(ordered(kept)[0].id);
  }

  function reverse() {
    setStops(stops.map((stop) => ({ ...stop, at: 100 - stop.at })));
  }

  return (
    <section
      aria-label='Gradient builder'
      className={cn(
        CARD,
        'grid w-full max-w-2xl gap-5 p-4 sm:grid-cols-[1fr_15rem]'
      )}
    >
      <div className='flex min-w-0 flex-col gap-4'>
        <div
          className='hairline-ring ring-foreground/10 min-h-40 flex-1 rounded-lg'
          style={{ background: gradient }}
        />
        <div className='px-2.5'>
          <div
            className={TRACK}
            style={{ background: bar }}
            onPointerDown={add}
          >
            {stops.map((stop) => (
              <StopHandle
                key={stop.id}
                stop={stop}
                isActive={stop.id === active}
                onActivate={() => setActive(stop.id)}
                onMove={(at) => change(stop.id, { at: clampedAt(at) })}
                onRemove={remove}
              />
            ))}
          </div>
        </div>
        <p className='text-muted-foreground text-xs'>
          Press the bar to add a stop, drag or use the arrow keys to move it.
        </p>
        <div className='flex flex-wrap items-center gap-2'>
          <Segments
            label='Kind of gradient'
            value={kind}
            segments={KINDS}
            onValueChange={setKind}
          />
          <Button variant='ghost' size='sm' onClick={reverse}>
            <ArrowLeftRightIcon />
            Reverse
          </Button>
          <Button
            variant='ghost'
            size='sm'
            disabled={stops.length <= FEWEST_STOPS}
            onClick={remove}
          >
            <Trash2Icon />
            Remove stop
          </Button>
        </div>
        {kind === 'linear' && (
          <div className='flex items-center gap-3 text-xs'>
            <span className='text-muted-foreground'>Angle</span>
            <Slider
              className='flex-1'
              value={angle}
              max={360}
              largeStep={15}
              thumbLabels={['Angle']}
              onValueChange={(next) => setAngle(Number(next))}
            />
            <span className='w-14 text-right tabular-nums'>{angle} deg</span>
          </div>
        )}
      </div>
      <div className='flex min-w-0 flex-col gap-4'>
        {current && (
          <ColorPicker
            value={current.color}
            onValueChange={(color) => change(current.id, { color })}
          />
        )}
        <div className='bg-foreground/[0.03] mt-auto flex items-start gap-2 rounded-md p-2'>
          <code className='line-clamp-3 min-w-0 flex-1 font-mono text-xs break-words'>
            {gradient}
          </code>
          <CopyButton text={gradient} label='Copy the gradient' />
        </div>
      </div>
    </section>
  );
}

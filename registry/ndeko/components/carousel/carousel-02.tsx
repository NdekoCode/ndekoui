'use client';

import { useEffect, useState } from 'react';

import { PauseIcon, PlayIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Carousel,
  CarouselArrows,
  CarouselContent,
  CarouselItem,
} from '@/registry/ndeko/ui/carousel';

const CARD =
  'bg-card hairline-ring ring-border w-full min-w-0 max-w-md rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const PART =
  'bg-foreground/10 h-1 flex-1 cursor-pointer overflow-hidden rounded-full outline-none focus-visible:ring-ring/40 focus-visible:ring-[3px]';

const PART_FILL =
  'bg-primary block h-full origin-left transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

const TICK_MS = 1000;

const STEPS = [
  {
    title: 'Warm the pot',
    text: 'Pour boiling water in the empty pot, swirl it, then throw it away.',
    seconds: 0,
  },
  {
    title: 'Measure the leaves',
    text: 'Two flat spoons of oolong for half a litre.',
    seconds: 0,
  },
  {
    title: 'First steep',
    text: 'Water at 90 degrees, lid on. Do not stir.',
    seconds: 45,
  },
  {
    title: 'Second steep',
    text: 'The same leaves again, a little longer this time.',
    seconds: 70,
  },
];

function clockOf(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

function fillOf(index: number, current: number) {
  if (index <= current) {
    return { transform: 'scaleX(1)' };
  }
  return { transform: 'scaleX(0)' };
}

function currentStepOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'step';
  }
  return undefined;
}

function timerLabelOf(isRunning: boolean, left: number) {
  if (left === 0) {
    return 'Start again';
  }
  if (isRunning) {
    return 'Pause';
  }
  return 'Start the timer';
}

function StepTimer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);
  const [isRunning, setIsRunning] = useState(false);
  const isDone = left === 0;
  const isTicking = isRunning && !isDone;

  useEffect(() => {
    if (!isTicking) {
      return;
    }
    const timer = setTimeout(() => setLeft(left - 1), TICK_MS);
    return () => clearTimeout(timer);
  }, [isTicking, left]);

  function toggle() {
    if (isDone) {
      setLeft(seconds);
      setIsRunning(true);
      return;
    }
    setIsRunning(!isRunning);
  }

  return (
    <div className='flex items-center gap-3'>
      <span role='timer' className='text-2xl font-semibold tabular-nums'>
        {clockOf(left)}
      </span>
      <Button variant='outline' onClick={toggle}>
        {isTicking ? <PauseIcon /> : <PlayIcon />}
        {timerLabelOf(isRunning, left)}
      </Button>
      <p aria-live='polite' className='text-success-foreground text-xs'>
        {isDone && 'Pour it now.'}
      </p>
    </div>
  );
}

export default function Carousel02() {
  const [index, setIndex] = useState(0);
  const isLast = index + 1 === STEPS.length;

  return (
    <section aria-label='How to brew' className={CARD}>
      <div className='flex items-center justify-between gap-3'>
        <h3 className='text-sm font-medium'>Oolong, step by step</h3>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {`${index + 1} of ${STEPS.length}`}
        </span>
      </div>
      <div className='mt-3 flex gap-1'>
        {STEPS.map((step, position) => (
          <button
            key={step.title}
            type='button'
            aria-label={`Go to ${step.title}`}
            aria-current={currentStepOf(position === index)}
            className={PART}
            onClick={() => setIndex(position)}
          >
            <span className={PART_FILL} style={fillOf(position, index)} />
          </button>
        ))}
      </div>
      <Carousel
        aria-label='Steps'
        className='mt-5'
        index={index}
        onIndexChange={setIndex}
      >
        <CarouselContent>
          {STEPS.map((step) => (
            <CarouselItem
              key={step.title}
              className='flex min-h-32 flex-col gap-2 pe-4'
            >
              <h4 className='text-lg font-semibold'>{step.title}</h4>
              <p className='text-muted-foreground text-[13px] leading-relaxed text-pretty'>
                {step.text}
              </p>
              {step.seconds > 0 && <StepTimer seconds={step.seconds} />}
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className='mt-4 flex items-center justify-between'>
          <CarouselArrows />
          <Button
            variant='ghost'
            size='sm'
            disabled={!isLast}
            onClick={() => setIndex(0)}
          >
            Brew another pot
          </Button>
        </div>
      </Carousel>
    </section>
  );
}

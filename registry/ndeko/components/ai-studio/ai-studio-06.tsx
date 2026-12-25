'use client';

import { useState } from 'react';

import { PauseIcon, PlayIcon, RotateCcwIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';

import { HINT, Meter, PICK, PanelCard, useSteps } from './_parts/panel';

const TICK_MS = 140;

const LAST_STEP = 60;

const STEPS_PER_EPOCH = 12;

const EPOCHS = LAST_STEP / STEPS_PER_EPOCH;

const BEST_STEP = 38;

const PLOT_WIDTH = 600;

const PLOT_HEIGHT = 180;

const TOP_LOSS = 2.4;

const GRID_LINES = [0, 60, 120, 180];

const DOT = 'size-2 rounded-full';

const CHECKPOINT = 'flex flex-col gap-0.5 px-3 py-2 text-[13px]';

type Phase = 'ready' | 'training' | 'paused' | 'finished';

const STATUSES = {
  ready: {
    label: 'Ready',
    variant: 'secondary',
    action: 'Start training',
    icon: <PlayIcon />,
  },
  training: {
    label: 'Training',
    variant: 'info',
    action: 'Pause',
    icon: <PauseIcon />,
  },
  paused: {
    label: 'Paused',
    variant: 'secondary',
    action: 'Resume',
    icon: <PlayIcon />,
  },
  finished: {
    label: 'Finished',
    variant: 'success',
    action: 'Train again',
    icon: <RotateCcwIcon />,
  },
} as const;

function phaseOf(step: number, isRunning: boolean): Phase {
  if (step >= LAST_STEP) {
    return 'finished';
  }
  if (isRunning) {
    return 'training';
  }
  if (step === 0) {
    return 'ready';
  }
  return 'paused';
}

function decayAt(step: number) {
  return Math.exp(-step / 14);
}

function trainingLossAt(step: number) {
  const folded = (step * 37) % 11;
  const wobble = (folded - 5) / 90;
  return 0.28 + 1.9 * decayAt(step) + wobble;
}

function checkLossAt(step: number) {
  const distance = Math.max(step - BEST_STEP, 0);
  return 0.46 + 1.75 * decayAt(step) + distance * 0.011;
}

function pointsOf(lossAt: (step: number) => number, lastStep: number) {
  const points = Array.from({ length: lastStep + 1 }, (_, step) => {
    const share = step / LAST_STEP;
    const height = lossAt(step) / TOP_LOSS;
    const x = share * PLOT_WIDTH;
    const y = PLOT_HEIGHT - height * PLOT_HEIGHT;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return points.join(' ');
}

function epochLossOf(epoch: number) {
  return checkLossAt(epoch * STEPS_PER_EPOCH);
}

function checkpointsOf(step: number) {
  const finished = Math.floor(step / STEPS_PER_EPOCH);
  return Array.from({ length: finished }, (_, index) => index + 1);
}

function bestEpochOf(checkpoints: number[]) {
  const ranked = checkpoints.toSorted(
    (left, right) => epochLossOf(left) - epochLossOf(right)
  );
  return ranked.at(0);
}

function epochOf(step: number) {
  const epoch = Math.floor(step / STEPS_PER_EPOCH) + 1;
  return Math.min(epoch, EPOCHS);
}

function adviceOf(step: number, best?: number, selected?: number) {
  if (best === undefined) {
    return 'A checkpoint is saved after each pass over the data.';
  }
  const nextEpochEnd = (best + 1) * STEPS_PER_EPOCH;
  if (step > nextEpochEnd) {
    return `Checkpoint ${selected} is selected. Loss on check rows rises after pass ${best}.`;
  }
  return `Checkpoint ${selected} is selected.`;
}

export default function AiStudio06() {
  const [step, setStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const status = STATUSES[phaseOf(step, isRunning)];
  const checkpoints = checkpointsOf(step);
  const best = bestEpochOf(checkpoints);
  const selected = picked ?? best;
  const trainingLoss = trainingLossAt(step).toFixed(2);
  const checkLoss = checkLossAt(step).toFixed(2);
  const share = step / LAST_STEP;

  useSteps(isRunning, TICK_MS, () => {
    const next = step + 1;
    setStep(next);
    if (next >= LAST_STEP) {
      setIsRunning(false);
    }
  });

  function toggle() {
    if (isRunning) {
      setIsRunning(false);
      return;
    }
    if (step >= LAST_STEP) {
      setStep(0);
      setPicked(null);
    }
    setIsRunning(true);
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='Tone of voice, small model'
      hint='Fine-tuning on 1,240 labelled replies.'
      note='Simulated job. The curves are illustrative.'
      action={
        <div className='flex items-center gap-2'>
          <Badge variant={status.variant}>{status.label}</Badge>
          <Button size='sm' variant='outline' onClick={toggle}>
            {status.icon}
            {status.action}
          </Button>
        </div>
      }
    >
      <div className='flex flex-col gap-2'>
        <p className='text-[13px] tabular-nums'>
          Pass {epochOf(step)} of {EPOCHS}, step {step} of {LAST_STEP}
        </p>
        <Meter value={share * 100} label='Training progress' />
      </div>
      <div className='flex flex-wrap gap-x-5 gap-y-1 text-xs'>
        <span className='flex items-center gap-1.5'>
          <span
            aria-hidden='true'
            className={DOT}
            style={{ backgroundColor: 'var(--series-1)' }}
          />
          Training rows
          <span className='font-medium tabular-nums'>{trainingLoss}</span>
        </span>
        <span className='flex items-center gap-1.5'>
          <span
            aria-hidden='true'
            className={DOT}
            style={{ backgroundColor: 'var(--series-3)' }}
          />
          Check rows
          <span className='font-medium tabular-nums'>{checkLoss}</span>
        </span>
      </div>
      <div className='relative'>
        <svg
          role='img'
          aria-label={`Loss after ${step} steps: ${trainingLoss} on training rows, ${checkLoss} on check rows`}
          viewBox='0 0 600 180'
          preserveAspectRatio='none'
          className='h-44 w-full overflow-visible'
        >
          {GRID_LINES.map((height) => (
            <line
              key={height}
              x1='0'
              x2='600'
              y1={height}
              y2={height}
              vectorEffect='non-scaling-stroke'
              style={{ stroke: 'var(--border)', strokeWidth: 1 }}
            />
          ))}
          <polyline
            points={pointsOf(trainingLossAt, step)}
            vectorEffect='non-scaling-stroke'
            style={{ fill: 'none', stroke: 'var(--series-1)', strokeWidth: 2 }}
          />
          <polyline
            points={pointsOf(checkLossAt, step)}
            vectorEffect='non-scaling-stroke'
            style={{
              fill: 'none',
              stroke: 'var(--series-3)',
              strokeWidth: 2,
              strokeDasharray: '5 4',
            }}
          />
        </svg>
        <div
          aria-hidden='true'
          className='text-muted-foreground mt-1.5 flex justify-between text-[11px] tabular-nums'
        >
          <span>Step 0</span>
          <span>Step {LAST_STEP}</span>
        </div>
      </div>
      <div className='flex flex-col gap-2'>
        <h4 className='text-[13px] font-medium'>Checkpoints</h4>
        <div className='grid grid-cols-2 gap-1.5 sm:grid-cols-5'>
          {checkpoints.map((epoch) => {
            const isSelected = epoch === selected;
            return (
              <button
                key={epoch}
                type='button'
                aria-pressed={isSelected}
                className={cn(
                  PICK,
                  CHECKPOINT,
                  isSelected && 'bg-primary/[0.08]',
                  !isSelected &&
                    'bg-foreground/[0.03] hover:bg-foreground/[0.05]'
                )}
                onClick={() => setPicked(epoch)}
              >
                <span className='font-medium'>Pass {epoch}</span>
                <span className='text-muted-foreground text-xs tabular-nums'>
                  Loss {epochLossOf(epoch).toFixed(2)}
                </span>
                {epoch === best && (
                  <span className='text-success-foreground text-xs'>
                    Lowest so far
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p aria-live='polite' className={HINT}>
          {adviceOf(step, best, selected)}
        </p>
      </div>
    </PanelCard>
  );
}

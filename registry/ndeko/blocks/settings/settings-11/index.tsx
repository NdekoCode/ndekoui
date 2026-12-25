'use client';

import { useId, useState } from 'react';
import { toast } from 'sonner';

import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments } from '@/registry/ndeko/ui/segments';
import { Switch } from '@/registry/ndeko/ui/switch';

import { MatrixGrid } from './grid';
import {
  applyPreset,
  discard,
  FIRST_MATRIX,
  isChanged,
  presetOf,
  PRESETS,
  reachTextOf,
  save,
  type Preset,
} from './model';

type SaveBarProps = {
  onDiscard: () => void;
  onSave: () => void;
};

function SaveBar({ onDiscard, onSave }: SaveBarProps) {
  return (
    <div className='bg-popover hairline-ring ring-border sticky bottom-4 flex items-center gap-2 rounded-xl py-2 pr-2 pl-4 shadow-lg transition-[opacity,translate] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none starting:translate-y-2 starting:opacity-0'>
      <p className='min-w-0 flex-1 truncate text-[13px] font-medium'>
        Changes not saved
      </p>
      <Button variant='ghost' onClick={onDiscard}>
        Discard
      </Button>
      <Button onClick={onSave}>Save</Button>
    </div>
  );
}

export default function Settings11() {
  const [matrix, setMatrix] = useState(FIRST_MATRIX);
  const pauseId = useId();
  const { isPaused } = matrix;

  function changePreset(preset: Preset | '') {
    if (preset) {
      setMatrix((now) => applyPreset(now, preset));
    }
  }

  function saveMatrix() {
    setMatrix(save);
    toast.success('Notifications saved');
  }

  return (
    <div className='bg-background text-foreground @container min-h-dvh w-full px-4 py-8'>
      <div className='mx-auto flex max-w-3xl flex-col gap-5'>
        <header className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <h1 className='text-xl font-semibold'>Notifications</h1>
            <p className='text-muted-foreground text-[13px]'>
              {reachTextOf(matrix)}
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <label htmlFor={pauseId} className='text-[13px] font-medium'>
              Pause everything
            </label>
            <Switch
              id={pauseId}
              checked={isPaused}
              onCheckedChange={(next) =>
                setMatrix((now) => ({ ...now, isPaused: next }))
              }
            />
          </div>
        </header>
        <section className='bg-card hairline-ring ring-border flex flex-col gap-6 rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
          <Segments<Preset | ''>
            label='Ready made choices'
            value={presetOf(matrix)}
            segments={PRESETS}
            onValueChange={changePreset}
            className='max-w-full self-start overflow-x-auto'
          />
          <div
            className={cn(
              'transition-opacity duration-200',
              isPaused && 'opacity-50'
            )}
          >
            <MatrixGrid matrix={matrix} setMatrix={setMatrix} />
          </div>
        </section>
        {isChanged(matrix) && (
          <SaveBar onDiscard={() => setMatrix(discard)} onSave={saveMatrix} />
        )}
      </div>
      <LiveRegion message={matrix.spoken} />
    </div>
  );
}

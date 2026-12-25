'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { countOf, wordsOf } from '@/registry/ndeko/lib/words';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';
import { Slider } from '@/registry/ndeko/ui/slider';

import {
  MODELS,
  costLabelOf,
  temperatureLabelOf,
  type Run,
  type Settings,
} from './data';
import { ENTER, HINT, PICK, singleValueOf } from './panel';

function runToneOf(isOpen: boolean) {
  if (isOpen) {
    return 'bg-primary/10';
  }
  return 'hover:bg-foreground/5';
}

function runLineOf(run: Run) {
  const words = countOf(wordsOf(run.text).length, 'word');
  const line = `${words}, ${costLabelOf(run)}`;
  if (run.isStopped) {
    return `${line}, stopped`;
  }
  return line;
}

function runTitleOf(run: Run) {
  const temperature = temperatureLabelOf(run.settings.temperature);
  return `Run ${run.number}, ${run.settings.model} at ${temperature}`;
}

type ControlsProps = {
  settings: Settings;
  isLocked: boolean;
  onChange: (settings: Settings) => void;
};

export function Controls({ settings, isLocked, onChange }: ControlsProps) {
  function changeModel(model: string | null) {
    if (model !== null) {
      onChange({ ...settings, model });
    }
  }

  function changeTemperature(value: number | readonly number[]) {
    onChange({ ...settings, temperature: singleValueOf(value) });
  }

  function changeLongest(value: number | readonly number[]) {
    onChange({ ...settings, longest: singleValueOf(value) });
  }

  return (
    <section aria-label='Settings' className='flex flex-col gap-4'>
      <h2 className='text-[13px] font-medium'>Settings</h2>
      <Select
        value={settings.model}
        disabled={isLocked}
        onValueChange={changeModel}
      >
        <SelectTrigger aria-label='Model' className='w-full'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MODELS.map((model) => (
            <SelectItem key={model.name} value={model.name}>
              {`${model.name}, $${model.price} per million`}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className='flex flex-col gap-2.5'>
        <div className='flex justify-between text-[13px]'>
          <span>Temperature</span>
          <span className='tabular-nums'>
            {temperatureLabelOf(settings.temperature)}
          </span>
        </div>
        <Slider
          value={settings.temperature}
          min={0}
          max={1.5}
          step={0.1}
          disabled={isLocked}
          thumbLabels={['Temperature']}
          onValueChange={changeTemperature}
        />
        <p className={HINT}>Above 0.9 the wording gets looser.</p>
      </div>
      <div className='flex flex-col gap-2.5'>
        <div className='flex justify-between text-[13px]'>
          <span>Longest reply</span>
          <span className='tabular-nums'>{`${settings.longest} words`}</span>
        </div>
        <Slider
          value={settings.longest}
          min={10}
          max={60}
          step={5}
          disabled={isLocked}
          thumbLabels={['Longest reply in words']}
          onValueChange={changeLongest}
        />
      </div>
    </section>
  );
}

type HistoryProps = {
  runs: Run[];
  open: number | null;
  onOpen: (run: Run) => void;
};

export function History({ runs, open, onOpen }: HistoryProps) {
  return (
    <section aria-label='Runs' className='flex flex-col gap-1.5'>
      <h2 className='text-[13px] font-medium'>Runs</h2>
      {runs.length === 0 && (
        <p className={HINT}>Each run is kept here with its settings.</p>
      )}
      {runs.toReversed().map((run) => {
        const isOpen = open === run.number;
        return (
          <button
            key={run.number}
            type='button'
            aria-pressed={isOpen}
            className={cn(
              PICK,
              ENTER,
              'flex w-full cursor-pointer flex-col gap-0.5 px-2.5 py-2',
              runToneOf(isOpen)
            )}
            onClick={() => onOpen(run)}
          >
            <span className='text-[13px]'>{runTitleOf(run)}</span>
            <span className={cn(HINT, 'tabular-nums')}>{runLineOf(run)}</span>
          </button>
        );
      })}
    </section>
  );
}

'use client';

import { useState } from 'react';

import { PlayIcon, StopIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf, wordsOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Label } from '@/registry/ndeko/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';
import { Slider } from '@/registry/ndeko/ui/slider';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { HINT, PanelCard, WELL, singleValueOf, useSteps } from './_parts/panel';

const WORD_MS = 55;

const WARM_FROM = 0.7;

const START_PROMPT =
  'Write a delivery notice for a parcel that is two days late.';

const OUTPUT =
  'flex min-w-0 flex-col gap-3 p-3 transition-[background-color] duration-200';

const MODELS = [
  {
    name: 'Alder Small',
    wordFactor: 1,
    calm: 'Your parcel is two days late. It now arrives on Thursday before 6 pm. You do not need to do anything.',
    warm: 'Small detour, sorry. Your parcel took the scenic road and lands on Thursday before 6 pm. Put the kettle on, we have the rest.',
  },
  {
    name: 'Alder Large',
    wordFactor: 2,
    calm: 'We are sorry: your parcel left our depot late and is running two days behind. The new date is Thursday, before 6 pm. If nobody is home, the driver leaves it with a neighbour and sends you a note.',
    warm: 'Somewhere between our depot and your door, a parcel lost track of time. We found it. It is two days behind, a little embarrassed, and due on Thursday before 6 pm. A neighbour can sign if you are out.',
  },
  {
    name: 'Birch Mini',
    wordFactor: 1,
    calm: 'Delay notice. Expected on Thursday before 6 pm. Reply MOVE to choose another day.',
    warm: 'Running late, not lost. See you on Thursday before 6 pm, or reply MOVE and pick a day that suits you better.',
  },
];

const SIDE_LABELS = ['First model', 'Second model'];

function replyWordsOf(model: number, temperature: number) {
  const chosen = MODELS[model];
  if (temperature >= WARM_FROM) {
    return wordsOf(chosen.warm);
  }
  return wordsOf(chosen.calm);
}

function stepsNeeded(models: number[], temperature: number, limit: number) {
  const steps = models.map((model) => {
    const words = replyWordsOf(model, temperature);
    const length = Math.min(words.length, limit);
    return Math.ceil(length / MODELS[model].wordFactor);
  });
  return Math.max(...steps);
}

function keepLabelOf(isKept: boolean) {
  if (isKept) {
    return 'Kept';
  }
  return 'Keep this reply';
}

function statusOf(
  isRunning: boolean,
  hasOutput: boolean,
  isCut: boolean,
  count: number
) {
  const words = countOf(count, 'word');
  if (isRunning) {
    return `Writing, ${words}`;
  }
  if (!hasOutput) {
    return 'Not run yet';
  }
  if (isCut) {
    return `Cut at the limit, ${words}`;
  }
  return `Done, ${words}`;
}

type OutputProps = {
  label: string;
  model: number;
  text: string;
  status: string;
  canKeep: boolean;
  isKept: boolean;
  onModelChange: (model: number) => void;
  onKeep: () => void;
};

function Output({
  label,
  model,
  text,
  status,
  canKeep,
  isKept,
  onModelChange,
  onKeep,
}: OutputProps) {
  const isEmpty = text === '';

  function changeModel(name: string | null) {
    const index = MODELS.findIndex((option) => option.name === name);
    onModelChange(Math.max(index, 0));
  }

  return (
    <div className={cn(WELL, OUTPUT, isKept && 'bg-primary/[0.07]')}>
      <Select value={MODELS[model].name} onValueChange={changeModel}>
        <SelectTrigger aria-label={label} className='w-full'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {MODELS.map((option) => (
            <SelectItem key={option.name} value={option.name}>
              {option.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className='min-h-32 text-[13px] leading-relaxed text-pretty'>
        {isEmpty && (
          <span className='text-muted-foreground'>
            The reply appears here once you run the prompt.
          </span>
        )}
        {text}
      </p>
      <div className='mt-auto flex flex-wrap items-center justify-between gap-2'>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {status}
        </span>
        <Button
          size='sm'
          variant='outline'
          disabled={!canKeep}
          aria-pressed={isKept}
          onClick={onKeep}
        >
          {keepLabelOf(isKept)}
        </Button>
      </div>
    </div>
  );
}

export default function AiStudio01() {
  const [prompt, setPrompt] = useState(START_PROMPT);
  const [temperature, setTemperature] = useState(0.3);
  const [limit, setLimit] = useState(40);
  const [models, setModels] = useState([0, 1]);
  const [step, setStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [kept, setKept] = useState<number | null>(null);
  const hasPrompt = prompt.trim() !== '';
  const hasOutput = step > 0;
  const canKeep = hasOutput && !isRunning;

  useSteps(isRunning, WORD_MS, () => {
    const next = step + 1;
    setStep(next);
    if (next >= stepsNeeded(models, temperature, limit)) {
      setIsRunning(false);
    }
  });

  function reset() {
    setStep(0);
    setIsRunning(false);
    setKept(null);
  }

  function toggleRun() {
    if (isRunning) {
      setIsRunning(false);
      return;
    }
    setStep(0);
    setKept(null);
    setIsRunning(true);
  }

  function changePrompt(event: React.ChangeEvent<HTMLTextAreaElement>) {
    setPrompt(event.target.value);
    reset();
  }

  function changeTemperature(next: number | readonly number[]) {
    setTemperature(singleValueOf(next));
    reset();
  }

  function changeLimit(next: number | readonly number[]) {
    setLimit(singleValueOf(next));
    reset();
  }

  function changeModel(side: number, model: number) {
    setModels(models.with(side, model));
    reset();
  }

  return (
    <PanelCard
      className='max-w-4xl'
      title='Playground'
      hint='One prompt, two models, the same settings.'
      note='Simulated replies. The models are fictional.'
      action={
        <Button disabled={!hasPrompt} onClick={toggleRun}>
          {isRunning && <StopIcon />}
          {isRunning && 'Stop'}
          {!isRunning && <PlayIcon />}
          {!isRunning && 'Run prompt'}
        </Button>
      }
    >
      <div className='grid gap-4 md:grid-cols-[minmax(0,1fr)_15rem]'>
        <Label className='flex-col items-stretch gap-1.5'>
          Prompt
          <Textarea
            value={prompt}
            placeholder='Ask both models something'
            className='min-h-28 font-normal'
            onChange={changePrompt}
          />
        </Label>
        <div className='flex flex-col gap-5'>
          <div className='flex flex-col gap-2.5'>
            <div className='flex justify-between text-[13px]'>
              <span>Temperature</span>
              <span className='tabular-nums'>{temperature.toFixed(1)}</span>
            </div>
            <Slider
              value={temperature}
              min={0}
              max={1}
              step={0.1}
              thumbLabels={['Temperature']}
              onValueChange={changeTemperature}
            />
            <p className={HINT}>
              Higher values take more freedom with the wording.
            </p>
          </div>
          <div className='flex flex-col gap-2.5'>
            <div className='flex justify-between text-[13px]'>
              <span>Longest reply</span>
              <span className='tabular-nums'>{countOf(limit, 'word')}</span>
            </div>
            <Slider
              value={limit}
              min={10}
              max={60}
              step={5}
              thumbLabels={['Longest reply in words']}
              onValueChange={changeLimit}
            />
          </div>
        </div>
      </div>
      <div className='grid gap-2 sm:grid-cols-2'>
        {models.map((model, side) => {
          const words = replyWordsOf(model, temperature);
          const arrived = step * MODELS[model].wordFactor;
          const shown = words.slice(0, Math.min(arrived, limit));
          const isCut = words.length > limit;
          return (
            <Output
              key={side}
              label={SIDE_LABELS[side]}
              model={model}
              text={shown.join(' ')}
              status={statusOf(isRunning, hasOutput, isCut, shown.length)}
              canKeep={canKeep}
              isKept={kept === side}
              onModelChange={(next) => changeModel(side, next)}
              onKeep={() => setKept(side)}
            />
          );
        })}
      </div>
    </PanelCard>
  );
}

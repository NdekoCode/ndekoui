'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Label } from '@/registry/ndeko/ui/label';
import { Slider } from '@/registry/ndeko/ui/slider';
import { Switch } from '@/registry/ndeko/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/registry/ndeko/ui/table';

import { PanelCard, singleValueOf } from './_parts/panel';

const TOKENS_PER_MILLION = 1_000_000;

const FIGURE = 'text-right tabular-nums';

const BAR =
  'bg-primary block h-full origin-left rounded-full transition-[scale] duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

const COUNT = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

type Model = {
  name: string;
  goodAt: string;
  context: number;
  inputPrice: number;
  outputPrice: number;
  firstWordMs: number;
};

const MODELS: Model[] = [
  {
    name: 'Alder Large',
    goodAt: 'Long reasoning',
    context: 200_000,
    inputPrice: 4,
    outputPrice: 16,
    firstWordMs: 820,
  },
  {
    name: 'Alder Small',
    goodAt: 'Everyday replies',
    context: 128_000,
    inputPrice: 0.6,
    outputPrice: 2.4,
    firstWordMs: 310,
  },
  {
    name: 'Birch Mini',
    goodAt: 'Labels and routing',
    context: 32_000,
    inputPrice: 0.1,
    outputPrice: 0.4,
    firstWordMs: 140,
  },
  {
    name: 'Cedar Pro',
    goodAt: 'Code and tables',
    context: 400_000,
    inputPrice: 2.5,
    outputPrice: 10,
    firstWordMs: 560,
  },
  {
    name: 'Willow Open',
    goodAt: 'Runs on your servers',
    context: 64_000,
    inputPrice: 0.3,
    outputPrice: 0.9,
    firstWordMs: 450,
  },
];

type Load = {
  input: number;
  output: number;
  requests: number;
};

const START_LOAD: Load = { input: 6_000, output: 800, requests: 20_000 };

type Dial = {
  key: keyof Load;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
};

const DIALS: Dial[] = [
  {
    key: 'input',
    label: 'Tokens sent',
    unit: 'per request',
    min: 1_000,
    max: 80_000,
    step: 1_000,
  },
  {
    key: 'output',
    label: 'Tokens written',
    unit: 'per request',
    min: 100,
    max: 4_000,
    step: 100,
  },
  {
    key: 'requests',
    label: 'Requests',
    unit: 'per month',
    min: 1_000,
    max: 100_000,
    step: 1_000,
  },
];

function monthlyCostOf(model: Model, load: Load) {
  const inputCost = load.input * model.inputPrice;
  const outputCost = load.output * model.outputPrice;
  const requestCost = (inputCost + outputCost) / TOKENS_PER_MILLION;
  return requestCost * load.requests;
}

function fits(model: Model, load: Load) {
  const needed = load.input + load.output;
  return needed <= model.context;
}

function rankedModels(load: Load) {
  return MODELS.toSorted((left, right) => {
    const leftCost = monthlyCostOf(left, load);
    const rightCost = monthlyCostOf(right, load);
    return leftCost - rightCost;
  });
}

type ModelRowProps = {
  model: Model;
  load: Load;
  highestCost: number;
  isCheapest: boolean;
};

function ModelRow({ model, load, highestCost, isCheapest }: ModelRowProps) {
  const isFitting = fits(model, load);
  const cost = monthlyCostOf(model, load);
  const share = cost / highestCost;
  const thousands = Math.floor(model.context / 1_000);

  return (
    <TableRow
      className={cn(
        'transition-colors duration-200',
        !isFitting && 'text-muted-foreground'
      )}
    >
      <TableCell>
        <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
          <span className='font-medium whitespace-nowrap'>{model.name}</span>
          {isCheapest && <Badge variant='success'>Cheapest that fits</Badge>}
          {!isFitting && <Badge variant='warning'>Request too long</Badge>}
        </div>
        <span className='text-muted-foreground text-xs'>{model.goodAt}</span>
      </TableCell>
      <TableCell className={FIGURE}>{thousands}k</TableCell>
      <TableCell className={FIGURE}>${model.inputPrice.toFixed(2)}</TableCell>
      <TableCell className={FIGURE}>${model.outputPrice.toFixed(2)}</TableCell>
      <TableCell className={FIGURE}>{model.firstWordMs} ms</TableCell>
      <TableCell className='min-w-32 text-right'>
        <span className='font-medium tabular-nums'>${COUNT.format(cost)}</span>
        <span
          aria-hidden='true'
          className='bg-foreground/10 mt-1.5 block h-1 overflow-hidden rounded-full'
        >
          <span className={BAR} style={{ scale: `${share.toFixed(4)} 1` }} />
        </span>
      </TableCell>
    </TableRow>
  );
}

export default function AiStudio02() {
  const [load, setLoad] = useState(START_LOAD);
  const [onlyFitting, setOnlyFitting] = useState(false);
  const ranked = rankedModels(load);
  const fitting = ranked.filter((model) => fits(model, load));
  const rows = ranked.filter((model) => !onlyFitting || fits(model, load));
  const cheapest = fitting.at(0);
  const costs = MODELS.map((model) => monthlyCostOf(model, load));
  const highestCost = Math.max(...costs);

  return (
    <PanelCard
      className='max-w-4xl'
      title='Compare models'
      hint='Set the size of your traffic, the monthly cost follows.'
      note='Illustrative prices for fictional models, in dollars per million tokens.'
      action={
        <Label className='font-normal'>
          <Switch checked={onlyFitting} onCheckedChange={setOnlyFitting} />
          Only models that fit
        </Label>
      }
    >
      <div className='grid gap-5 sm:grid-cols-3'>
        {DIALS.map((dial) => (
          <div key={dial.key} className='flex flex-col gap-2.5'>
            <div className='flex items-baseline justify-between gap-2 text-[13px]'>
              <span>
                {dial.label}{' '}
                <span className='text-muted-foreground text-xs'>
                  {dial.unit}
                </span>
              </span>
              <span className='font-medium tabular-nums'>
                {COUNT.format(load[dial.key])}
              </span>
            </div>
            <Slider
              value={load[dial.key]}
              min={dial.min}
              max={dial.max}
              step={dial.step}
              thumbLabels={[dial.label]}
              onValueChange={(next) =>
                setLoad({ ...load, [dial.key]: singleValueOf(next) })
              }
            />
          </div>
        ))}
      </div>
      <div
        role='group'
        tabIndex={0}
        aria-label='Models'
        className='focus-visible:ring-ring/25 overflow-x-auto outline-none focus-visible:ring-[3px] focus-visible:ring-inset [&>div]:overflow-visible'
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Model</TableHead>
              <TableHead className='text-right'>Context</TableHead>
              <TableHead className='text-right'>Sent</TableHead>
              <TableHead className='text-right'>Written</TableHead>
              <TableHead className='text-right'>First word</TableHead>
              <TableHead className='text-right'>Cost a month</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((model) => (
              <ModelRow
                key={model.name}
                model={model}
                load={load}
                highestCost={highestCost}
                isCheapest={model === cheapest}
              />
            ))}
          </TableBody>
        </Table>
      </div>
      <p aria-live='polite' className='text-[13px]'>
        {countOf(fitting.length, 'model')} can hold a request of this size
      </p>
    </PanelCard>
  );
}

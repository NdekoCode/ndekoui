'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Slider } from '@/registry/ndeko/ui/slider';
import { figureOf, moneyOf } from '@/registry/ndeko/ui/sparkline';

import { FigureRow, ILLUSTRATIVE, Panel } from './_parts/panel';
import { priceFrom } from './_parts/ticket';

const HIGHEST_RISK = 3;

const CAUTION_RISK = 2;

const RAIL = 'relative h-2 w-full overflow-hidden rounded-full';

const RAIL_PART =
  'absolute inset-y-0 transition-[left,width] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const PROBLEM =
  'text-destructive-ink text-[13px] text-pretty transition-opacity duration-150 starting:opacity-0';

const RISK_LABELS = ['Risk on this trade, in percent of the account'];

const FIRST_TEXTS = {
  account: '25000',
  entry: '92.50',
  stop: '88.00',
  target: '104.00',
};

const FIRST_RISK = 1;

type Texts = typeof FIRST_TEXTS;

type TextName = keyof Texts;

const TEXT_NAMES = Object.keys(FIRST_TEXTS) as TextName[];

const PRICE_FIELDS: readonly { name: TextName; label: string }[] = [
  { name: 'entry', label: 'Entry' },
  { name: 'stop', label: 'Stop' },
  { name: 'target', label: 'Target' },
];

type Sizing = {
  shares: number;
  cost: number;
  loss: number;
  gain: number;
  ratio: number;
  stopPart: number;
  isCapped: boolean;
};

function sizingOf(texts: Texts, risk: number): Sizing | string {
  const account = priceFrom(texts.account);
  if (account === null) {
    return 'Enter the size of the account';
  }
  const entry = priceFrom(texts.entry);
  if (entry === null) {
    return 'Enter an entry price above zero';
  }
  const stop = priceFrom(texts.stop);
  if (stop === null) {
    return 'Enter a stop price above zero';
  }
  const target = priceFrom(texts.target);
  if (target === null) {
    return 'Enter a target price above zero';
  }
  if (entry === stop) {
    return 'The stop has to differ from the entry';
  }
  const isSameWay = Math.sign(entry - stop) === Math.sign(target - entry);
  if (!isSameWay) {
    return 'The target sits on the other side of the entry from the stop';
  }
  const distance = Math.abs(entry - stop);
  const reach = Math.abs(target - entry);
  const allowedLoss = (account * risk) / 100;
  const wanted = Math.floor(allowedLoss / distance);
  const affordable = Math.floor(account / entry);
  const shares = Math.min(wanted, affordable);
  if (shares < 1) {
    return 'One share already risks more than that';
  }
  return {
    shares,
    cost: shares * entry,
    loss: shares * distance,
    gain: shares * reach,
    ratio: reach / distance,
    stopPart: (distance / (distance + reach)) * 100,
    isCapped: wanted > affordable,
  };
}

function shareWordsOf(shares: number) {
  if (shares === 1) {
    return '1 share';
  }
  return `${figureOf(shares, 0)} shares`;
}

function riskWordsOf(risk: number) {
  if (risk > CAUTION_RISK) {
    return 'Ten losses in a row would cost a fifth of the account or more.';
  }
  return 'Most plans keep this at 2% or less.';
}

function riskInkOf(risk: number) {
  if (risk > CAUTION_RISK) {
    return 'text-warning-foreground text-xs text-pretty';
  }
  return 'text-muted-foreground text-xs text-pretty';
}

function percentTextOf(percent: number) {
  return `${percent.toFixed(2)}%`;
}

type FigureFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function FigureField({ label, value, onChange }: FigureFieldProps) {
  return (
    <Field invalid={priceFrom(value) === null} className='gap-0'>
      <FieldLabel className='mb-1.5'>{label}</FieldLabel>
      <Input
        inputMode='decimal'
        autoComplete='off'
        className='tabular-nums'
        value={value}
        onValueChange={onChange}
      />
    </Field>
  );
}

function SizingFacts({ sizing }: { sizing: Sizing }) {
  const stopWidth = percentTextOf(sizing.stopPart);
  const gainWidth = percentTextOf(100 - sizing.stopPart);

  return (
    <div className='flex flex-col gap-4'>
      <div>
        <p className='text-muted-foreground text-xs'>Position size</p>
        <p className='text-2xl leading-8 font-semibold tabular-nums'>
          {shareWordsOf(sizing.shares)}
        </p>
      </div>
      <div className='flex flex-col gap-1.5'>
        <div aria-hidden='true' className={RAIL}>
          <span
            className={cn(RAIL_PART, 'bg-destructive/70')}
            style={{ left: 0, width: stopWidth }}
          />
          <span
            className={cn(RAIL_PART, 'border-card bg-success/70 border-l-2')}
            style={{ left: stopWidth, width: gainWidth }}
          />
        </div>
        <div className='flex justify-between text-xs font-medium tabular-nums'>
          <span className='text-destructive-ink'>
            {`Lose ${moneyOf(sizing.loss)}`}
          </span>
          <span className='text-success-foreground'>
            {`Gain ${moneyOf(sizing.gain)}`}
          </span>
        </div>
      </div>
      <dl className='flex flex-col'>
        <FigureRow label='Reward for the risk'>
          {`${sizing.ratio.toFixed(1)} to 1`}
        </FigureRow>
        <FigureRow label='Cost of the position'>
          {moneyOf(sizing.cost)}
        </FigureRow>
      </dl>
      {sizing.isCapped && (
        <p className='text-warning-foreground text-xs text-pretty'>
          The account buys fewer shares than the risk would allow.
        </p>
      )}
    </div>
  );
}

export default function Trading16() {
  const [texts, setTexts] = useState(FIRST_TEXTS);
  const [risk, setRisk] = useState(FIRST_RISK);
  const sizing = sizingOf(texts, risk);
  const hasFirstTexts = TEXT_NAMES.every(
    (name) => texts[name] === FIRST_TEXTS[name]
  );
  const isFirst = hasFirstTexts && risk === FIRST_RISK;

  const change = (name: TextName, text: string) => {
    setTexts({ ...texts, [name]: text });
  };

  const reset = () => {
    setTexts(FIRST_TEXTS);
    setRisk(FIRST_RISK);
  };

  return (
    <Panel
      title='Position size'
      note={ILLUSTRATIVE}
      className='max-w-2xl'
      actions={
        <Button variant='ghost' size='sm' disabled={isFirst} onClick={reset}>
          Reset
        </Button>
      }
    >
      <div className='grid gap-6 px-4 pb-4 @lg:grid-cols-2'>
        <div className='flex flex-col gap-4'>
          <FigureField
            label='Account size'
            value={texts.account}
            onChange={(text) => change('account', text)}
          />
          <div className='flex flex-col gap-2'>
            <div className='flex justify-between text-[13px]'>
              <span className='font-medium'>Risk on this trade</span>
              <span className='font-medium tabular-nums'>
                {percentTextOf(risk)}
              </span>
            </div>
            <Slider
              value={risk}
              min={0.25}
              max={HIGHEST_RISK}
              step={0.25}
              thumbLabels={RISK_LABELS}
              onValueChange={(next) => setRisk(Number(next))}
            />
            <p className={riskInkOf(risk)}>{riskWordsOf(risk)}</p>
          </div>
          <div className='grid grid-cols-3 gap-2'>
            {PRICE_FIELDS.map(({ name, label }) => (
              <FigureField
                key={name}
                label={label}
                value={texts[name]}
                onChange={(text) => change(name, text)}
              />
            ))}
          </div>
        </div>
        <div aria-live='polite' className='bg-foreground/[0.03] rounded-lg p-4'>
          <AnimatedSize>
            {typeof sizing === 'string' ? (
              <p className={PROBLEM}>{sizing}</p>
            ) : (
              <SizingFacts sizing={sizing} />
            )}
          </AnimatedSize>
        </div>
      </div>
    </Panel>
  );
}

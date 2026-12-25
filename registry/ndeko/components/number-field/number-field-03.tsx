'use client';

import { useState } from 'react';

import {
  NumberField,
  type NumberFormatOptions,
} from '@/registry/ndeko/ui/number-field';

type Year = {
  number: number;
  interest: number;
  capital: number;
};

const CARD =
  'bg-card hairline-ring ring-border grid w-full min-w-0 max-w-2xl gap-6 rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:grid-cols-[13rem_1fr]';

const BAR =
  'flex min-w-0 flex-1 origin-bottom flex-col justify-end gap-px transition-transform duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const FIRST_AMOUNT = 18_000;

const FIRST_RATE = 4.5;

const FIRST_YEARS = 6;

const MONTHS = 12;

const CURRENCY_FORMAT: NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
};

const MONEY = new Intl.NumberFormat('en-US', CURRENCY_FORMAT);

function monthlyRateOf(rate: number) {
  return rate / 100 / MONTHS;
}

function monthlyOf(amount: number, rate: number, years: number) {
  const months = years * MONTHS;
  const monthlyRate = monthlyRateOf(rate);
  if (monthlyRate === 0) {
    return amount / months;
  }
  const growth = (1 + monthlyRate) ** -months;
  return (amount * monthlyRate) / (1 - growth);
}

function scheduleOf(amount: number, rate: number, years: number) {
  const payment = monthlyOf(amount, rate, years);
  const monthlyRate = monthlyRateOf(rate);
  const schedule: Year[] = [];
  let left = amount;
  for (let number = 1; number <= years; number += 1) {
    let interest = 0;
    for (let month = 0; month < MONTHS; month += 1) {
      const due = left * monthlyRate;
      interest += due;
      left -= payment - due;
    }
    const capital = payment * MONTHS - interest;
    schedule.push({ number, interest, capital });
  }
  return schedule;
}

function interestOf(schedule: Year[]) {
  let total = 0;
  for (const year of schedule) {
    total += year.interest;
  }
  return total;
}

function partStyleOf(part: number, whole: number) {
  const share = (part / whole) * 100;
  return { height: `${share.toFixed(1)}%` };
}

export default function NumberField03() {
  const [amount, setAmount] = useState(FIRST_AMOUNT);
  const [rate, setRate] = useState(FIRST_RATE);
  const [years, setYears] = useState(FIRST_YEARS);
  const monthly = monthlyOf(amount, rate, years);
  const schedule = scheduleOf(amount, rate, years);
  const interest = interestOf(schedule);
  const yearly = monthly * MONTHS;

  const changeYears = (next: number | null) => {
    const wanted = next ?? FIRST_YEARS;
    setYears(Math.round(wanted));
  };

  return (
    <section aria-label='Loan calculator' className={CARD}>
      <div className='flex flex-col gap-4'>
        <NumberField
          label='Amount to borrow'
          value={amount}
          min={1_000}
          max={90_000}
          step={500}
          format={CURRENCY_FORMAT}
          onValueChange={(next) => setAmount(next ?? FIRST_AMOUNT)}
        />
        <NumberField
          label='Yearly rate, in percent'
          value={rate}
          min={0}
          max={15}
          step={0.1}
          onValueChange={(next) => setRate(next ?? FIRST_RATE)}
        />
        <NumberField
          label='Years to pay back'
          description='Drag a label sideways to try values quickly.'
          value={years}
          min={1}
          max={15}
          onValueChange={changeYears}
        />
      </div>
      <div className='flex min-w-0 flex-col gap-4'>
        <div>
          <p className='text-muted-foreground text-xs'>
            Each month, illustrative
          </p>
          <p aria-live='polite' className='text-2xl font-semibold tabular-nums'>
            {MONEY.format(monthly)}
          </p>
          <p className='text-muted-foreground text-xs tabular-nums'>
            {`${MONEY.format(interest)} of interest in total`}
          </p>
        </div>
        <div
          role='img'
          aria-label='Interest and capital paid each year'
          className='flex h-36 items-end gap-1'
        >
          {schedule.map((year) => (
            <div
              key={year.number}
              className='flex h-full min-w-0 flex-1 flex-col gap-1'
            >
              <div className={BAR}>
                <span
                  className='rounded-t-xs bg-(--series-3)'
                  style={partStyleOf(year.interest, yearly)}
                />
                <span
                  className='rounded-b-xs bg-(--series-1)'
                  style={partStyleOf(year.capital, yearly)}
                />
              </div>
              <span className='text-muted-foreground text-center text-[11px] tabular-nums'>
                {year.number}
              </span>
            </div>
          ))}
        </div>
        <div className='text-muted-foreground flex gap-4 text-xs'>
          <span className='flex items-center gap-1.5'>
            <span
              className='size-2 rounded-full'
              style={{ background: 'var(--series-3)' }}
            />
            Interest
          </span>
          <span className='flex items-center gap-1.5'>
            <span
              className='size-2 rounded-full'
              style={{ background: 'var(--series-1)' }}
            />
            Capital
          </span>
        </div>
      </div>
    </section>
  );
}

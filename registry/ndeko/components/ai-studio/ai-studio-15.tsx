'use client';

import { useState } from 'react';

import {
  BellIcon,
  BellOffIcon,
  TriangleAlertIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Label } from '@/registry/ndeko/ui/label';
import { Slider } from '@/registry/ndeko/ui/slider';
import { Switch } from '@/registry/ndeko/ui/switch';

import { ENTER, HINT, PanelCard, WELL, singleValueOf } from './_parts/panel';

const SPEND = [
  6, 7, 5, 9, 11, 4, 3, 8, 10, 12, 9, 14, 5, 4, 13, 15, 11, 16, 18, 6, 5, 14,
  17, 19, 15, 21, 8, 7, 18, 20,
];

const DAYS = SPEND.length;

const HIGHEST_DAY = Math.max(...SPEND);

const BAR =
  'min-w-0 flex-1 origin-bottom rounded-t-[3px] transition-[background-color,opacity] duration-200';

const FILL =
  'absolute inset-0 origin-left transition-[scale,background-color] duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

const ALERT = 'flex items-center gap-3 p-3 transition-colors duration-200';

type Alert = {
  share: number;
  title: string;
  action: string;
  isOn: boolean;
};

const START_ALERTS: Alert[] = [
  {
    share: 0.5,
    title: 'Half of the budget',
    action: 'Send an email to the owner',
    isOn: true,
  },
  {
    share: 0.8,
    title: '80% of the budget',
    action: 'Email everyone with a key',
    isOn: true,
  },
  {
    share: 1,
    title: 'Budget reached',
    action: 'Pause every key until next month',
    isOn: false,
  },
];

function spentBy(day: number) {
  const days = SPEND.slice(0, day);
  return days.reduce((total, spend) => total + spend, 0);
}

function dayReaching(amount: number) {
  const index = SPEND.findIndex((_, day) => spentBy(day + 1) >= amount);
  if (index < 0) {
    return Infinity;
  }
  return index + 1;
}

function stopDayOf(alerts: Alert[], budget: number) {
  const pause = alerts[2];
  if (!pause.isOn) {
    return Infinity;
  }
  return dayReaching(budget * pause.share);
}

function moneyOf(amount: number) {
  return `$${amount.toFixed(0)}`;
}

function projectionLineOf(day: number, budget: number, stop: number) {
  if (stop <= day) {
    return `Keys are paused since day ${stop}.`;
  }
  const pace = spentBy(day) / day;
  const projected = pace * DAYS;
  const amount = moneyOf(projected);
  if (projected > budget) {
    return `At this pace the month ends at ${amount}, above the budget.`;
  }
  return `At this pace the month ends at ${amount}.`;
}

function alertLineOf(alert: Alert, budget: number, day: number) {
  if (!alert.isOn) {
    return 'Off';
  }
  const amount = budget * alert.share;
  const reached = dayReaching(amount);
  if (reached <= day) {
    return `Sent on day ${reached}, at ${moneyOf(amount)}`;
  }
  return `Waits for ${moneyOf(amount)}`;
}

function barClassOf(index: number, day: number, stop: number) {
  if (index >= day) {
    return cn(BAR, 'bg-foreground/10');
  }
  if (index >= stop) {
    return cn(BAR, 'bg-foreground/10 opacity-50');
  }
  return cn(BAR, 'bg-primary');
}

function barStyleOf(spend: number) {
  const share = (spend / HIGHEST_DAY) * 100;
  return { height: `${share.toFixed(1)}%` };
}

function fillColorOf(share: number) {
  if (share >= 1) {
    return 'bg-destructive';
  }
  if (share >= 0.8) {
    return 'bg-warning';
  }
  return 'bg-primary';
}

function fillStyleOf(share: number) {
  const shown = Math.min(share, 1);
  return { scale: `${shown.toFixed(4)} 1` };
}

function AlertIcon({ isFired, isOn }: { isFired: boolean; isOn: boolean }) {
  if (isFired) {
    return (
      <TriangleAlertIcon className={cn('text-warning-foreground', ENTER)} />
    );
  }
  if (isOn) {
    return <BellIcon />;
  }
  return <BellOffIcon />;
}

export default function AiStudio15() {
  const [budget, setBudget] = useState(300);
  const [day, setDay] = useState(18);
  const [alerts, setAlerts] = useState(START_ALERTS);
  const stop = stopDayOf(alerts, budget);
  const spent = spentBy(Math.min(day, stop));
  const share = spent / budget;
  const usedPercent = share * 100;
  const ticks = alerts.filter((alert) => alert.isOn && alert.share < 1);

  function switchAlert(index: number, isOn: boolean) {
    setAlerts(alerts.with(index, { ...alerts[index], isOn }));
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='Usage and budget'
      hint='Move the day to see when each alert goes out.'
      note='Illustrative spend for a fictional workspace.'
    >
      <div className='flex flex-col gap-2'>
        <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
          <p className='text-2xl font-semibold tabular-nums'>
            {moneyOf(spent)}
            <span className='text-muted-foreground text-[13px] font-normal'>
              {' '}
              of {moneyOf(budget)}
            </span>
          </p>
          <span className='text-[13px] tabular-nums'>
            {usedPercent.toFixed(0)}% used
          </span>
        </div>
        <div aria-hidden='true' className='relative pb-1.5'>
          <div className='bg-foreground/10 relative h-2 overflow-hidden rounded-full'>
            <span
              className={cn(FILL, fillColorOf(share))}
              style={fillStyleOf(share)}
            />
          </div>
          {ticks.map((alert) => (
            <span
              key={alert.title}
              className='bg-foreground/50 absolute top-0 h-3.5 w-px'
              style={{ left: `${alert.share * 100}%` }}
            />
          ))}
        </div>
        <p aria-live='polite' className={HINT}>
          {projectionLineOf(day, budget, stop)}
        </p>
      </div>
      <div aria-hidden='true' className='flex h-24 items-end gap-[3px]'>
        {SPEND.map((spend, index) => (
          <span
            key={index}
            className={barClassOf(index, day, stop)}
            style={barStyleOf(spend)}
          />
        ))}
      </div>
      <div className='grid gap-5 sm:grid-cols-2'>
        <div className='flex flex-col gap-2.5'>
          <div className='flex justify-between text-[13px]'>
            <span>Day of the month</span>
            <span className='tabular-nums'>{day}</span>
          </div>
          <Slider
            value={day}
            min={1}
            max={30}
            step={1}
            thumbLabels={['Day of the month']}
            onValueChange={(next) => setDay(singleValueOf(next))}
          />
        </div>
        <div className='flex flex-col gap-2.5'>
          <div className='flex justify-between text-[13px]'>
            <span>Monthly budget</span>
            <span className='tabular-nums'>{moneyOf(budget)}</span>
          </div>
          <Slider
            value={budget}
            min={100}
            max={500}
            step={20}
            thumbLabels={['Monthly budget in dollars']}
            onValueChange={(next) => setBudget(singleValueOf(next))}
          />
        </div>
      </div>
      <div className='flex flex-col gap-1.5'>
        {alerts.map((alert, index) => {
          const isReached = dayReaching(budget * alert.share) <= day;
          const isFired = alert.isOn && isReached;
          return (
            <Label
              key={alert.title}
              className={cn(WELL, ALERT, isFired && 'bg-warning/10')}
            >
              <span className='text-muted-foreground [&_svg]:size-4'>
                <AlertIcon isFired={isFired} isOn={alert.isOn} />
              </span>
              <span className='flex min-w-0 flex-1 flex-col gap-1'>
                <span>{alert.title}</span>
                <span className='text-muted-foreground text-xs leading-normal font-normal text-pretty'>
                  {alert.action}. {alertLineOf(alert, budget, day)}
                </span>
              </span>
              <Switch
                checked={alert.isOn}
                onCheckedChange={(isOn) => switchAlert(index, isOn)}
              />
            </Label>
          );
        })}
      </div>
    </PanelCard>
  );
}

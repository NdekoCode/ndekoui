'use client';

import { useEffect, useState } from 'react';

import {
  ArrowLeftRightIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  LoaderCircleIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AmountInput, numberOf } from '@/registry/ndeko/ui/amount-input';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { Confirm } from './_parts/confirm';
import { DetailRow, Illustrative, Outcome, Panel } from './_parts/panel';
import {
  NETWORKS,
  minutesOf,
  networkOf,
  tokenAmountOf,
  tokenOf,
  usdOf,
} from './_parts/wallet';

const LEG_MS = 1300;

const LEGS = [
  'Lock on the first network',
  'Checked by the bridge',
  'Release on the second',
];

const BRIDGE_SHARE = 0.0015;

const LEG =
  'flex items-center gap-2.5 text-[13px] [&>svg]:size-4 [&>svg]:shrink-0';

const NETWORK_ITEMS = NETWORKS.map((network) => ({
  value: network.id,
  label: network.name,
}));

const TOKEN = tokenOf('OXD');

function feeOf(from: string, to: string, amount: number) {
  const networkFees = networkOf(from).feeUsd + networkOf(to).feeUsd;
  return networkFees + amount * BRIDGE_SHARE;
}

function waitOf(from: string, to: string) {
  const minutes = networkOf(from).minutes + networkOf(to).minutes + 1;
  return minutesOf(minutes);
}

function problemOf(from: string, to: string, amount: number, arriving: number) {
  if (from === to) {
    return 'Pick two different networks';
  }
  if (amount <= 0) {
    return 'Enter an amount';
  }
  if (amount > TOKEN.balance) {
    return 'Not enough OXD';
  }
  if (arriving <= 0) {
    return 'The fees are higher than the amount';
  }
  return null;
}

type NetworkSelectProps = {
  label: string;
  value: string;
  disabled: boolean;
  onChange: (id: string) => void;
};

function NetworkSelect({
  label,
  value,
  disabled,
  onChange,
}: NetworkSelectProps) {
  function change(next: string | null) {
    if (next) {
      onChange(next);
    }
  }

  return (
    <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
      <span className='text-muted-foreground text-xs'>{label}</span>
      <Select
        items={NETWORK_ITEMS}
        value={value}
        disabled={disabled}
        onValueChange={change}
      >
        <SelectTrigger
          aria-label={label}
          className='w-full max-sm:gap-1.5 max-sm:px-2 max-sm:text-[13px]'
        >
          <TokenMark seed={value} size='xs' />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {NETWORKS.map((network) => (
            <SelectItem key={network.id} value={network.id}>
              <TokenMark seed={network.id} size='xs' />
              {network.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

type LegRowProps = {
  name: string;
  isDone: boolean;
  isCurrent: boolean;
};

function LegRow({ name, isDone, isCurrent }: LegRowProps) {
  const isAhead = !isDone && !isCurrent;

  return (
    <li className={LEG}>
      {isDone && <CircleCheckIcon className='text-success-foreground' />}
      {isCurrent && (
        <LoaderCircleIcon className='text-primary-ink animate-spin' />
      )}
      {isAhead && <CircleDashedIcon className='text-muted-foreground' />}
      <span className={cn(isCurrent && 'font-medium')}>{name}</span>
    </li>
  );
}

export default function Crypto11() {
  const [from, setFrom] = useState('tarnway');
  const [to, setTo] = useState('veldra');
  const [amount, setAmount] = useState('250');
  const [leg, setLeg] = useState<number | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const count = numberOf(amount);
  const fee = feeOf(from, to, count);
  const arriving = Math.max(count - fee, 0);
  const problem = problemOf(from, to, count, arriving);
  const source = networkOf(from).name;
  const target = networkOf(to).name;
  const isMoving = leg !== null;
  const isDone = leg === LEGS.length;
  const isBlocked = problem !== null || isMoving;

  let action = problem ?? `Bridge to ${target}`;
  if (isMoving) {
    action = 'Bridge in progress';
  }

  useEffect(() => {
    if (leg === null || leg >= LEGS.length) {
      return;
    }
    const timer = setTimeout(() => setLeg(leg + 1), LEG_MS);
    return () => clearTimeout(timer);
  }, [leg]);

  function flip() {
    setFrom(to);
    setTo(from);
  }

  if (isDone) {
    return (
      <Panel title='Bridge OXD' hint='Move the same token to another network.'>
        <Outcome
          tone='success'
          title='The bridge is complete'
          text={`${tokenAmountOf(arriving, 'OXD')} is ready on ${target}.`}
        >
          <Button type='button' variant='outline' onClick={() => setLeg(null)}>
            Bridge again
          </Button>
        </Outcome>
      </Panel>
    );
  }

  return (
    <Panel title='Bridge OXD' hint='Move the same token to another network.'>
      <div className='flex items-end gap-2'>
        <NetworkSelect
          label='From'
          value={from}
          disabled={isMoving}
          onChange={setFrom}
        />
        <Button
          type='button'
          variant='ghost'
          size='icon'
          aria-label='Reverse the direction'
          disabled={isMoving}
          onClick={flip}
        >
          <ArrowLeftRightIcon className='size-4' />
        </Button>
        <NetworkSelect
          label='To'
          value={to}
          disabled={isMoving}
          onChange={setTo}
        />
      </div>
      {isMoving && (
        <ol
          aria-live='polite'
          className='bg-foreground/[0.03] flex flex-col gap-3 rounded-lg p-3'
        >
          {LEGS.map((name, index) => (
            <LegRow
              key={name}
              name={name}
              isDone={index < leg}
              isCurrent={index === leg}
            />
          ))}
        </ol>
      )}
      {!isMoving && (
        <AmountInput
          className='py-3'
          label='Amount to bridge'
          value={amount}
          onValueChange={setAmount}
          symbol='OXD'
          price={TOKEN.price}
          balance={TOKEN.balance}
          decimals={2}
        />
      )}
      <div className='flex flex-col gap-2'>
        <DetailRow label='Fees'>{usdOf(fee)}</DetailRow>
        <DetailRow label='Expected time'>{waitOf(from, to)}</DetailRow>
        <DetailRow label='Arrives'>{tokenAmountOf(arriving, 'OXD')}</DetailRow>
      </div>
      <Button
        type='button'
        size='lg'
        className='w-full'
        disabled={isBlocked}
        onClick={() => setIsAsking(true)}
      >
        {action}
      </Button>
      <Illustrative text='Illustrative fees and times' />
      <Confirm
        isOpen={isAsking}
        title='Start the bridge?'
        text={`${tokenAmountOf(count, 'OXD')} will be locked on ${source} until it is released on ${target}. You cannot stop it halfway.`}
        action='Lock and bridge'
        onClose={() => setIsAsking(false)}
        onConfirm={() => setLeg(0)}
      />
    </Panel>
  );
}

'use client';

import { CircleCheckIcon } from '@/registry/ndeko/lib/icons';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { ChoiceMenu } from './choice-menu';
import { NETWORK_NAME, PEOPLE, TOKENS } from './data';
import { moneyOf, shortAddressOf } from './format';
import {
  amountWorthOf,
  goTo,
  holdingLabelOf,
  recipientOf,
  review,
  send,
  SPEED_TERMS,
  startSending,
  takeAll,
  type Speed,
  type WalletProps,
} from './model';
import { DetailRow, PageCard, TOKEN_CHOICES } from './parts';

const SPEEDS: Segment<Speed>[] = [
  { value: 'slow', label: 'Slow' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Fast' },
];

type SpeedPickerProps = WalletProps & {
  label: string;
};

export function SpeedPicker({ wallet, act, label }: SpeedPickerProps) {
  return (
    <Segments
      label={label}
      value={wallet.speed}
      segments={SPEEDS}
      onValueChange={(speed) => act((current) => ({ ...current, speed }))}
      className='w-full'
      itemClassName='flex-1'
    />
  );
}

export function speedLineOf(speed: Speed) {
  const { fee, wait } = SPEED_TERMS[speed];
  return `Fee ${moneyOf(fee)}, arrives in ${wait}`;
}

function SendForm({ wallet, act }: WalletProps) {
  const { addressError, amountError, token } = wallet;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    act(review);
  }

  function changeAddress(address: string) {
    act((current) => ({ ...current, address, addressError: null }));
  }

  function changeAmount(amount: string) {
    act((current) => ({ ...current, amount, amountError: null }));
  }

  function pickToken(picked: number) {
    act((current) => ({ ...current, token: picked, amountError: null }));
  }

  return (
    <form noValidate onSubmit={submit} className='flex flex-col gap-5'>
      <Field invalid={addressError !== null} className='gap-0'>
        <FieldLabel className='mb-1.5'>To</FieldLabel>
        <Input
          value={wallet.address}
          placeholder='vy1'
          autoComplete='off'
          spellCheck={false}
          onValueChange={changeAddress}
        />
        <ErrorPresence error={addressError} />
      </Field>
      <div
        role='group'
        aria-label='People you know'
        className='-mt-2 flex flex-wrap gap-1.5'
      >
        {PEOPLE.map(({ name, address }) => (
          <Button
            key={address}
            variant='secondary'
            size='sm'
            onClick={() => changeAddress(address)}
          >
            <Avatar seed={name} className='size-4' />
            {name}
          </Button>
        ))}
      </div>
      <Field invalid={amountError !== null} className='gap-0'>
        <FieldLabel className='mb-1.5'>Amount</FieldLabel>
        <div className='flex gap-2'>
          <Input
            value={wallet.amount}
            placeholder='0'
            inputMode='decimal'
            autoComplete='off'
            className='tabular-nums'
            onValueChange={changeAmount}
          />
          <ChoiceMenu
            label='Token'
            value={token}
            choices={TOKEN_CHOICES}
            onChange={pickToken}
            className='w-28 shrink-0'
          />
        </div>
        <ErrorPresence error={amountError} />
        <div className='text-muted-foreground mt-1.5 flex items-center justify-between gap-2 text-xs tabular-nums'>
          <span>{amountWorthOf(wallet)}</span>
          <button
            type='button'
            onClick={() => act(takeAll)}
            className='hover:text-foreground focus-visible:ring-ring/25 cursor-pointer rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-[3px]'
          >
            Use all, {holdingLabelOf(wallet, token)}
          </button>
        </div>
      </Field>
      <div className='flex flex-col gap-1.5'>
        <SpeedPicker label='Speed' wallet={wallet} act={act} />
        <p className='text-muted-foreground text-xs tabular-nums'>
          {speedLineOf(wallet.speed)}
        </p>
      </div>
      <Button type='submit' className='w-full'>
        Continue
      </Button>
    </form>
  );
}

function SendReview({ wallet, act }: WalletProps) {
  const { symbol } = TOKENS[wallet.token];
  const { fee, wait } = SPEED_TERMS[wallet.speed];
  const address = shortAddressOf(wallet.address.trim());

  function goBack() {
    act((current) => ({ ...current, sendStep: 'form' }));
  }

  return (
    <div className='flex flex-col gap-5'>
      <p className='text-center'>
        <span className='block text-2xl font-semibold tabular-nums'>
          {wallet.amount.trim()} {symbol}
        </span>
        <span className='text-muted-foreground text-[13px] tabular-nums'>
          {amountWorthOf(wallet)}
        </span>
      </p>
      <dl className='bg-foreground/[0.03] flex flex-col gap-2 rounded-lg p-3'>
        <DetailRow label='To' value={recipientOf(wallet)} />
        <DetailRow label='Address' value={address} />
        <DetailRow label='Network' value={NETWORK_NAME} />
        <DetailRow label='Fee' value={moneyOf(fee)} />
        <DetailRow label='Arrives in' value={wait} />
      </dl>
      <p className='text-muted-foreground text-xs text-pretty'>
        A transfer cannot be undone. Check the last characters of the address.
      </p>
      <div className='grid grid-cols-2 gap-2'>
        <Button variant='outline' onClick={goBack}>
          Back
        </Button>
        <Button onClick={() => act(send)}>Send now</Button>
      </div>
    </div>
  );
}

function SendDone({ wallet, act }: WalletProps) {
  const { wait } = SPEED_TERMS[wallet.speed];

  return (
    <div className='flex flex-col items-center gap-4 py-4 text-center'>
      <CircleCheckIcon className='text-success-foreground size-10' />
      <div className='flex flex-col gap-1'>
        <p className='text-sm font-medium'>
          On its way to {recipientOf(wallet)}
        </p>
        <p className='text-muted-foreground text-[13px]'>
          The network confirms it in {wait}.
        </p>
      </div>
      <div className='grid w-full grid-cols-2 gap-2'>
        <Button variant='outline' onClick={() => act(startSending)}>
          Send again
        </Button>
        <Button onClick={() => act((current) => goTo(current, 'activity'))}>
          See activity
        </Button>
      </div>
    </div>
  );
}

const STEPS = { form: SendForm, review: SendReview, sent: SendDone };

export function SendPage({ wallet, act }: WalletProps) {
  const Step = STEPS[wallet.sendStep];

  return (
    <PageCard
      title='Send'
      line='To anyone with an address on the Veyra network.'
    >
      <Step wallet={wallet} act={act} />
    </PageCard>
  );
}

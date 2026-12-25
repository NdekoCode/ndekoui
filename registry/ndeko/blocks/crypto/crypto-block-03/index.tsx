'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { ArrowLeftIcon, ArrowUpRightIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AddressText } from '@/registry/ndeko/ui/address-text';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Progress } from '@/registry/ndeko/ui/progress';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import {
  AMOUNT,
  FACTS,
  FEE_LIMIT,
  FEE_PERCENT,
  FEE_USED,
  NEEDED,
  RAW,
  RECEIVER,
  RECEIVER_NAME,
  STARTING_CONFIRMATIONS,
  stateOf,
  TRANSACTION_ID,
} from './data';
import { DetailRow, Illustrative, SURFACE } from './panel';
import {
  amountOf,
  tokenAmountOf,
  tokenOf,
  usdOf,
  WALLET_ADDRESS,
  WALLET_NAME,
} from './wallet';

const TICK_MS = 1200;

const PAGE = 'bg-background text-foreground min-h-dvh w-full';

const CONTENT =
  'mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 md:px-6 md:py-10';

const CARD = 'flex flex-col gap-4 p-5';

const PARTY =
  'bg-foreground/[0.03] flex min-w-0 items-center gap-3 rounded-lg p-3';

const TOKEN = tokenOf('TRN');

type PartyProps = {
  label: string;
  name: string;
  address: string;
  mark: React.ReactNode;
};

function Party({ label, name, address, mark }: PartyProps) {
  return (
    <div className={PARTY}>
      {mark}
      <div className='flex min-w-0 flex-col'>
        <span className='text-muted-foreground text-xs'>{label}</span>
        <span className='truncate text-[13px] font-medium'>{name}</span>
        <AddressText value={address} className='text-muted-foreground -ms-1' />
      </div>
    </div>
  );
}

export default function CryptoBlock03() {
  const [confirmations, setConfirmations] = useState(STARTING_CONFIRMATIONS);
  const state = stateOf(confirmations);
  const isFinal = confirmations >= NEEDED;

  useEffect(() => {
    if (isFinal) {
      return;
    }
    const timer = setTimeout(
      () => setConfirmations(confirmations + 1),
      TICK_MS
    );
    return () => clearTimeout(timer);
  }, [confirmations, isFinal]);

  return (
    <div className={PAGE}>
      <main className={CONTENT}>
        <div>
          <Button
            variant='ghost'
            className='text-muted-foreground -ms-3'
            onClick={() => toast.message('The activity page would open here')}
          >
            <ArrowLeftIcon />
            Activity
          </Button>
        </div>
        <section aria-label='Summary' className={cn(SURFACE, CARD)}>
          <div className='flex items-start justify-between gap-3'>
            <div className='flex min-w-0 items-center gap-3'>
              <TokenMark seed={TOKEN.symbol} badge={TOKEN.network} size='lg' />
              <div className='flex min-w-0 flex-col'>
                <h1 className='text-xl font-semibold tabular-nums'>
                  {`Sent ${amountOf(AMOUNT)} TRN`}
                </h1>
                <p className='text-muted-foreground text-[13px] tabular-nums'>
                  {`${usdOf(AMOUNT * TOKEN.price)}, today at 14:02`}
                </p>
              </div>
            </div>
            <Badge variant={state.variant} className='shrink-0'>
              {state.label}
            </Badge>
          </div>
          <Progress
            value={(confirmations / NEEDED) * 100}
            aria-label='Confirmations'
          />
          <div className='flex items-baseline justify-between gap-3 text-xs'>
            <p aria-live='polite' className='text-muted-foreground'>
              {state.words}
            </p>
            <span className='shrink-0 tabular-nums'>
              {`${confirmations} of ${NEEDED}`}
            </span>
          </div>
        </section>
        <section aria-label='Sender and receiver' className={cn(SURFACE, CARD)}>
          <div className='grid gap-2 sm:grid-cols-2'>
            <Party
              label='From'
              name={WALLET_NAME}
              address={WALLET_ADDRESS}
              mark={<TokenMark seed={WALLET_NAME} />}
            />
            <Party
              label='To'
              name={RECEIVER_NAME}
              address={RECEIVER}
              mark={<Avatar seed={RECEIVER_NAME} />}
            />
          </div>
        </section>
        <div className='grid items-start gap-4 sm:grid-cols-2'>
          <section aria-label='Details' className={cn(SURFACE, CARD)}>
            <h2 className='text-sm font-medium'>Details</h2>
            <div className='flex flex-col gap-2.5'>
              <DetailRow label='Transaction'>
                <AddressText
                  value={TRANSACTION_ID}
                  copyLabel='Copy the transaction id'
                />
              </DetailRow>
              {FACTS.map((fact) => (
                <DetailRow key={fact.label} label={fact.label}>
                  {fact.value}
                </DetailRow>
              ))}
            </div>
          </section>
          <section aria-label='Fee' className={cn(SURFACE, CARD)}>
            <h2 className='text-sm font-medium'>Fee</h2>
            <div className='flex flex-col gap-2.5'>
              <DetailRow label='Paid'>
                {tokenAmountOf(FEE_USED, TOKEN.symbol)}
              </DetailRow>
              <DetailRow label='Limit you set'>
                {tokenAmountOf(FEE_LIMIT, TOKEN.symbol)}
              </DetailRow>
              <DetailRow label='Worth'>
                {usdOf(FEE_USED * TOKEN.price)}
              </DetailRow>
            </div>
            <Progress
              value={FEE_PERCENT}
              aria-label='Share of the fee limit used'
            />
            <p className='text-muted-foreground text-xs text-pretty'>
              The part of the limit that was not used stayed in your wallet.
            </p>
          </section>
        </div>
        <section aria-label='Raw data' className={cn(SURFACE, CARD)}>
          <div className='flex items-center justify-between gap-3'>
            <h2 className='text-sm font-medium'>Raw data</h2>
            <CopyButton text={RAW} label='Copy the raw data' />
          </div>
          <pre className='bg-foreground/[0.04] overflow-x-auto rounded-lg p-3 font-mono text-xs'>
            {RAW}
          </pre>
        </section>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <Illustrative text='Illustrative transaction and prices' />
          <div className='flex gap-2'>
            <Button
              variant='ghost'
              disabled={!isFinal}
              onClick={() => setConfirmations(STARTING_CONFIRMATIONS)}
            >
              Replay
            </Button>
            <Button
              variant='outline'
              onClick={() =>
                toast.message(
                  'The send screen would open with the same receiver'
                )
              }
            >
              <ArrowUpRightIcon />
              Send again
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

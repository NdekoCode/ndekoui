'use client';

import { ArrowUpDownIcon } from '@/registry/ndeko/lib/icons';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import { ChoiceMenu } from './choice-menu';
import { amountOf } from './format';
import {
  flip,
  holdingLabelOf,
  pickFrom,
  pickTo,
  swap,
  swapQuoteOf,
  type WalletProps,
} from './model';
import { DetailRow, PageCard, TOKEN_CHOICES } from './parts';

export function SwapPage({ wallet, act }: WalletProps) {
  const { swapFrom, swapTo, swapError } = wallet;
  const quote = swapQuoteOf(wallet);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    act(swap);
  }

  function changeAmount(swapAmount: string) {
    act((current) => ({ ...current, swapAmount, swapError: null }));
  }

  return (
    <PageCard
      title='Swap'
      line='Trade one token for another at the shown rate.'
    >
      <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
        <div className='flex flex-col items-center gap-1'>
          <div className='bg-foreground/[0.03] w-full rounded-lg p-3'>
            <Field invalid={swapError !== null} className='gap-0'>
              <FieldLabel className='mb-1.5'>You pay</FieldLabel>
              <div className='flex gap-2'>
                <Input
                  value={wallet.swapAmount}
                  placeholder='0'
                  inputMode='decimal'
                  autoComplete='off'
                  className='tabular-nums'
                  onValueChange={changeAmount}
                />
                <ChoiceMenu
                  label='Token you pay with'
                  value={swapFrom}
                  choices={TOKEN_CHOICES}
                  onChange={(token) =>
                    act((current) => pickFrom(current, token))
                  }
                  className='w-28 shrink-0'
                />
              </div>
              <ErrorPresence error={swapError} />
            </Field>
            <p className='text-muted-foreground mt-1.5 text-xs tabular-nums'>
              You hold {holdingLabelOf(wallet, swapFrom)}
            </p>
          </div>
          <Button
            variant='outline'
            size='icon-sm'
            aria-label='Swap the two tokens'
            onClick={() => act(flip)}
            className='z-10 -my-3'
          >
            <ArrowUpDownIcon />
          </Button>
          <div className='bg-foreground/[0.03] w-full rounded-lg p-3'>
            <p className='mb-1.5 text-[13px] font-medium'>You get</p>
            <div className='flex items-center gap-2'>
              <output className='min-w-0 flex-1 truncate text-lg font-semibold tabular-nums'>
                {amountOf(quote.gets)}
              </output>
              <ChoiceMenu
                label='Token you get'
                value={swapTo}
                choices={TOKEN_CHOICES}
                onChange={(token) => act((current) => pickTo(current, token))}
                className='w-28 shrink-0'
              />
            </div>
            <p className='text-muted-foreground mt-1.5 text-xs tabular-nums'>
              You hold {holdingLabelOf(wallet, swapTo)}
            </p>
          </div>
        </div>
        <dl className='flex flex-col gap-1.5'>
          <DetailRow label='Rate' value={quote.rate} />
          <DetailRow label='Fees, included' value={quote.fee} />
        </dl>
        <Button type='submit' className='w-full'>
          Swap
        </Button>
      </form>
    </PageCard>
  );
}

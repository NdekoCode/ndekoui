'use client';

import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { QrCode } from '@/registry/ndeko/ui/qr-code';

import { ChoiceMenu } from './choice-menu';
import { TOKENS } from './data';
import type { WalletProps } from './model';
import { PageCard, TOKEN_CHOICES } from './parts';

export function ReceivePage({ wallet, act }: WalletProps) {
  const { symbol, address } = TOKENS[wallet.receiveToken];

  function pickToken(receiveToken: number) {
    act((current) => ({ ...current, receiveToken }));
  }

  return (
    <PageCard
      title='Receive'
      line='Share this address with the person who pays you.'
    >
      <div className='flex flex-col items-center gap-4'>
        <ChoiceMenu
          label='Token to receive'
          value={wallet.receiveToken}
          choices={TOKEN_CHOICES}
          onChange={pickToken}
          className='w-32'
        />
        <QrCode
          value={address}
          label={`Code of the ${symbol} address`}
          className='size-44'
        />
        <p className='text-muted-foreground max-w-64 text-center text-xs text-pretty'>
          Scan it with a wallet, or copy the address below.
        </p>
      </div>
      <div className='bg-foreground/[0.03] flex items-center gap-2 rounded-lg py-2 ps-3 pe-2'>
        <p className='min-w-0 flex-1 font-mono text-xs break-all'>{address}</p>
        <CopyButton text={address} label='Copy the address' />
      </div>
      <p className='text-muted-foreground text-xs text-pretty'>
        Only send {symbol} on the Veyra network here.
      </p>
    </PageCard>
  );
}

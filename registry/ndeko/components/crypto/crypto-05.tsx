'use client';

import { useState } from 'react';

import { AddressText } from '@/registry/ndeko/ui/address-text';
import { numberOf } from '@/registry/ndeko/ui/amount-input';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import { Field, FieldDescription, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { QrCode } from '@/registry/ndeko/ui/qr-code';
import { RadioGroup, RadioGroupItem } from '@/registry/ndeko/ui/radio-group';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { Callout, Panel } from './_parts/panel';
import { amountTextOf } from './_parts/token-field';
import { NETWORKS, TOKENS, WALLET_ADDRESS, networkOf } from './_parts/wallet';

const ADDRESSES: Record<string, string> = {
  tarnway: WALLET_ADDRESS,
  veldra: 'vld1tb999c39wfgrmevf8dq472sgrw8mursftfmemt',
  quorin: 'qrn1ft6bumncaqaxztkdqwhjjsxqcxrzf7ukqkn447',
  lumeth: 'lmh1qq3mpvpd2rm7p2aj0vf6d7bkvb06u3yd6yyu4d',
};

function symbolsOn(id: string) {
  const tokens = TOKENS.filter((token) => token.network === id);
  const symbols = tokens.map((token) => token.symbol);
  return symbols.join(' and ');
}

function requestOf(id: string, amount: string) {
  const request = `${id}:${ADDRESSES[id]}`;
  if (numberOf(amount) <= 0) {
    return request;
  }
  return `${request}?amount=${amount}`;
}

export default function Crypto05() {
  const [id, setId] = useState('tarnway');
  const [amount, setAmount] = useState('');
  const picked = networkOf(id);

  function changeAmount(typed: string) {
    setAmount(amountTextOf(typed));
  }

  return (
    <Panel
      title='Receive'
      hint='Pick the network the sender will use.'
      className='max-w-sm'
    >
      <RadioGroup
        aria-label='Network'
        className='grid grid-cols-2 gap-2'
        value={id}
        onValueChange={(next: string) => setId(next)}
      >
        {NETWORKS.map((network) => (
          <label
            key={network.id}
            className='bg-foreground/[0.03] has-data-checked:bg-foreground/[0.07] flex cursor-pointer items-center gap-2 rounded-lg p-2 text-[13px] transition-colors duration-150'
          >
            <TokenMark seed={network.id} size='sm' />
            <span className='min-w-0 flex-1 truncate'>{network.name}</span>
            <RadioGroupItem value={network.id} />
          </label>
        ))}
      </RadioGroup>
      <div className='flex flex-col items-center gap-3 py-2'>
        <Swap swapKey={id}>
          <QrCode
            value={requestOf(id, amount)}
            label={`QR code of your ${picked.name} address`}
            className='size-44'
          />
        </Swap>
        <AddressText value={ADDRESSES[id]} />
      </div>
      <Field className='gap-1.5'>
        <FieldLabel>Amount to request</FieldLabel>
        <Input
          inputMode='decimal'
          placeholder='0'
          className='tabular-nums'
          value={amount}
          onValueChange={changeAmount}
        />
        <FieldDescription className='text-xs'>
          Optional, in {picked.native}. The code fills it in for the sender.
        </FieldDescription>
      </Field>
      <Callout tone='warning'>
        Send only {symbolsOn(id)} on {picked.name} to this address. Tokens sent
        from another network are lost.
      </Callout>
    </Panel>
  );
}

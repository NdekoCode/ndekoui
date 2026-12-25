'use client';

import { useState } from 'react';

import { AddressText } from '@/registry/ndeko/ui/address-text';
import { Badge } from '@/registry/ndeko/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';
import { QrCode } from '@/registry/ndeko/ui/qr-code';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { Balance } from './balance';
import { RecentActivity, TokenList } from './lists';
import { WALLET_ADDRESS, WALLET_NAME } from './wallet';

const PAGE = 'bg-background text-foreground min-h-dvh w-full';

const CONTENT =
  'mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6 md:px-6 md:py-10';

export default function CryptoBlock01() {
  const [isHidden, setIsHidden] = useState(false);
  const [isReceiving, setIsReceiving] = useState(false);

  return (
    <div className={PAGE}>
      <main className={CONTENT}>
        <header className='flex flex-wrap items-center justify-between gap-3'>
          <div className='flex min-w-0 items-center gap-3'>
            <TokenMark seed={WALLET_NAME} badge='tarnway' />
            <div className='flex min-w-0 flex-col'>
              <h1 className='truncate text-sm font-medium'>{WALLET_NAME}</h1>
              <AddressText
                value={WALLET_ADDRESS}
                className='text-muted-foreground -ms-1'
              />
            </div>
          </div>
          <Badge variant='success'>Connected to Tarnway</Badge>
        </header>
        <Balance
          isHidden={isHidden}
          onHiddenChange={setIsHidden}
          onReceive={() => setIsReceiving(true)}
        />
        <div className='grid items-start gap-4 lg:grid-cols-[3fr_2fr]'>
          <TokenList isHidden={isHidden} />
          <RecentActivity isHidden={isHidden} />
        </div>
      </main>
      <Dialog open={isReceiving} onOpenChange={setIsReceiving}>
        <DialogContent className='max-w-xs'>
          <DialogHeader>
            <DialogTitle>Receive on Tarnway</DialogTitle>
            <DialogDescription>
              Send only TRN and OXD to this address. Tokens from another network
              are lost.
            </DialogDescription>
          </DialogHeader>
          <div className='flex flex-col items-center gap-3'>
            <QrCode
              value={`tarnway:${WALLET_ADDRESS}`}
              label='QR code of your Tarnway address'
              className='size-44'
            />
            <AddressText value={WALLET_ADDRESS} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

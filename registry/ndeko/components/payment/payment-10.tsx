'use client';

import { useId, useState } from 'react';

import { numberOf } from '@/registry/ndeko/ui/amount-input';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Label } from '@/registry/ndeko/ui/label';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';
import { QrCode } from '@/registry/ndeko/ui/qr-code';
import { Switch } from '@/registry/ndeko/ui/switch';

import { Confirm } from './_parts/confirm';
import { centsOf, moneyOf, moneyTextOf } from './_parts/money';
import { Panel, morphStateOf, useWork } from './_parts/panel';

const CREATE_MS = 800;

const LONGEST_NOTE = 48;

function slugOf(note: string) {
  const dashed = note.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return dashed.replace(/^-|-$/g, '');
}

function kindOf(isReusable: boolean) {
  if (isReusable) {
    return 'open';
  }
  return 'once';
}

function linkOf(note: string, amount: string, isReusable: boolean) {
  const kind = kindOf(isReusable);
  const slug = slugOf(note);
  const cents = centsOf(numberOf(amount));
  return `https://pay.marram.example/${kind}/${slug}-${cents}`;
}

function usesWordsOf(isReusable: boolean) {
  if (isReusable) {
    return 'Anyone with the link can pay, as often as they like.';
  }
  return 'Closes by itself after the first payment.';
}

function problemOf(note: string, amount: string) {
  if (slugOf(note) === '') {
    return 'Say what the payment is for';
  }
  if (numberOf(amount) < 1) {
    return 'Ask for at least $1.00';
  }
  return null;
}

export default function Payment10() {
  const switchId = useId();
  const [note, setNote] = useState('Portrait session');
  const [amount, setAmount] = useState('120');
  const [isReusable, setIsReusable] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const problem = problemOf(note, amount);
  const hasProblem = problem !== null;

  const creating = useWork(CREATE_MS, () => {
    setLink(linkOf(note, amount, isReusable));
  });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasProblem) {
      creating.start();
    }
  }

  return (
    <Panel
      title='Payment link'
      hint='Send it in a message or show the code at the counter.'
      className='max-w-sm'
    >
      {link && (
        <>
          <div className='flex flex-col items-center gap-3 transition-opacity duration-200 starting:opacity-0'>
            <QrCode
              value={link}
              label={`QR code of the payment link for ${note.trim()}`}
              className='size-44'
            />
            <div className='flex flex-col items-center gap-0.5 text-center'>
              <span className='text-2xl font-semibold tabular-nums'>
                {moneyOf(numberOf(amount))}
              </span>
              <span className='text-muted-foreground text-[13px] text-pretty'>
                {note}
              </span>
            </div>
          </div>
          <div className='bg-foreground/[0.04] flex items-center gap-2 rounded-lg py-1.5 ps-3 pe-1.5'>
            <span className='min-w-0 flex-1 truncate font-mono text-xs'>
              {link}
            </span>
            <CopyButton text={link} label='Copy the payment link' />
          </div>
          <p className='text-muted-foreground text-xs'>
            {usesWordsOf(isReusable)}
          </p>
          <Button
            type='button'
            variant='outline'
            className='w-full'
            onClick={() => setIsAsking(true)}
          >
            Close this link
          </Button>
        </>
      )}
      {!link && (
        <form className='flex flex-col gap-4' onSubmit={submit}>
          <Field className='gap-1.5'>
            <FieldLabel>What is it for</FieldLabel>
            <Input
              maxLength={LONGEST_NOTE}
              autoComplete='off'
              value={note}
              onValueChange={setNote}
            />
          </Field>
          <Field className='gap-1.5'>
            <FieldLabel>Amount in dollars</FieldLabel>
            <Input
              inputMode='decimal'
              autoComplete='off'
              placeholder='0.00'
              className='tabular-nums'
              value={amount}
              onValueChange={(typed) => setAmount(moneyTextOf(typed))}
            />
          </Field>
          <div className='flex items-center justify-between gap-3'>
            <div className='flex min-w-0 flex-col gap-1'>
              <Label htmlFor={switchId}>Can be paid many times</Label>
              <span className='text-muted-foreground text-xs text-pretty'>
                {usesWordsOf(isReusable)}
              </span>
            </div>
            <Switch
              id={switchId}
              checked={isReusable}
              onCheckedChange={setIsReusable}
            />
          </div>
          <MorphButton
            type='submit'
            state={morphStateOf(creating.isWorking)}
            labels={{
              idle: problem ?? 'Create the link',
              busy: 'Creating the link',
              done: 'Created',
            }}
            size='lg'
            className='w-full'
            disabled={hasProblem}
          />
        </form>
      )}
      <Confirm
        isOpen={isAsking}
        title='Close this link?'
        text='People who open it will see that it is closed. You cannot open the same link again.'
        action='Close the link'
        onClose={() => setIsAsking(false)}
        onConfirm={() => setLink(null)}
      />
    </Panel>
  );
}

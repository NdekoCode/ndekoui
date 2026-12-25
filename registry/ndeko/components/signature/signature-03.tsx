'use client';

import { useEffect, useState } from 'react';

import {
  CheckIcon,
  FileTextIcon,
  SignatureIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';
import { MorphButton, type MorphState } from '@/registry/ndeko/ui/morph-button';
import {
  SignatureInk,
  SignaturePad,
  type Stroke,
} from '@/registry/ndeko/ui/signature-pad';

import { CARD, ENTER, isSigned } from './_parts/ink';

const SEND_MS = 1000;

const SIGN_HERE =
  'border-primary/50 text-primary-ink hover:bg-primary/5 focus-visible:ring-ring/30 flex h-20 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed text-[13px] font-medium outline-none transition-[background-color,scale] duration-150 focus-visible:ring-[3px] active:scale-[0.99] motion-reduce:active:scale-100 [&_svg]:size-4';

const SIGNED =
  'border-foreground/30 hover:bg-foreground/[0.03] focus-visible:ring-ring/30 flex h-20 w-full cursor-pointer items-center justify-center rounded-md border-b p-1 outline-none transition-colors duration-150 focus-visible:ring-[3px] disabled:pointer-events-none';

const HALL_HAND = {
  fontFamily: "'Snell Roundhand','Segoe Script',cursive",
};

const CLAUSES = [
  {
    title: 'The room',
    text: 'Harbour Hall lends its ground floor to the workshop from 9:00 to 17:00 on Saturday 20 February.',
  },
  {
    title: 'The deposit',
    text: 'A deposit of 120 is paid with the booking and returned within ten days, less any repair.',
  },
  {
    title: 'Leaving the room',
    text: 'Tables go back to the store room. The last person out closes the shutters and returns the key.',
  },
];

const LABELS: Record<MorphState, string> = {
  idle: 'Finish and send',
  busy: 'Sending',
  done: 'Sent',
};

function badgeOf(hasSignature: boolean, isDone: boolean) {
  if (isDone) {
    return <Badge variant='success'>Signed by both</Badge>;
  }
  if (hasSignature) {
    return <Badge variant='info'>Ready to send</Badge>;
  }
  return <Badge variant='warning'>Waiting for you</Badge>;
}

export default function Signature03() {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<Stroke[]>([]);
  const [signature, setSignature] = useState<Stroke[]>([]);
  const [state, setState] = useState<MorphState>('idle');
  const hasSignature = signature.length > 0;
  const isSettled = state !== 'idle';
  const isDone = state === 'done';

  useEffect(() => {
    if (state !== 'busy') {
      return;
    }
    const timer = setTimeout(() => setState('done'), SEND_MS);
    return () => clearTimeout(timer);
  }, [state]);

  function open() {
    setDraft(signature);
    setIsOpen(true);
  }

  function place() {
    setSignature(draft);
    setIsOpen(false);
  }

  function restart() {
    setSignature([]);
    setState('idle');
  }

  return (
    <>
      <section
        aria-label='Room agreement'
        className={cn(CARD, 'w-full max-w-lg min-w-0 p-1.5')}
      >
        <header className='flex items-center gap-2.5 px-3 pt-2 pb-3'>
          <FileTextIcon className='text-muted-foreground size-4' />
          <h3 className='min-w-0 flex-1 text-sm font-medium text-pretty'>
            Room agreement, Harbour Hall
          </h3>
          {badgeOf(hasSignature, isDone)}
        </header>
        <div className='bg-background hairline-ring ring-border flex flex-col gap-4 rounded-lg px-6 py-7'>
          {CLAUSES.map((clause, index) => (
            <div
              key={clause.title}
              className='flex gap-3 text-[13px] leading-6'
            >
              <span className='text-muted-foreground w-4 tabular-nums'>
                {index + 1}.
              </span>
              <p>
                <span className='font-medium'>{clause.title}. </span>
                {clause.text}
              </p>
            </div>
          ))}
          <div className='grid gap-6 pt-4 sm:grid-cols-2'>
            <div className='flex flex-col gap-1.5'>
              <div className='border-foreground/30 flex h-20 items-end border-b pb-2'>
                <span
                  className='truncate text-2xl leading-relaxed'
                  style={HALL_HAND}
                >
                  Oskar Lindqvist
                </span>
              </div>
              <span className='text-muted-foreground text-xs'>
                Oskar Lindqvist, for the hall
              </span>
            </div>
            <div className='flex flex-col gap-1.5'>
              {hasSignature ? (
                <button
                  type='button'
                  className={SIGNED}
                  aria-label='Change your signature'
                  disabled={isSettled}
                  onClick={open}
                >
                  <SignatureInk strokes={signature} className='h-full w-auto' />
                </button>
              ) : (
                <button type='button' className={SIGN_HERE} onClick={open}>
                  <SignatureIcon />
                  Sign here
                </button>
              )}
              <span className='text-muted-foreground text-xs'>
                Tomasa Reyes, for the workshop
              </span>
            </div>
          </div>
        </div>
        <footer className='flex min-h-14 flex-wrap items-center justify-between gap-2 px-3 pt-3 pb-1.5'>
          {isDone ? (
            <>
              <p
                key='sent'
                role='status'
                className={cn(ENTER, 'flex items-center gap-1.5 text-[13px]')}
              >
                <CheckIcon className='text-success-foreground size-4' />
                Both sides have a copy.
              </p>
              <Button variant='ghost' size='sm' onClick={restart}>
                Start again
              </Button>
            </>
          ) : (
            <>
              <p key='waiting' className='text-muted-foreground text-xs'>
                Fictional agreement
              </p>
              <MorphButton
                state={state}
                labels={LABELS}
                disabled={!hasSignature}
                onClick={() => setState('busy')}
              />
            </>
          )}
        </footer>
      </section>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Sign as Tomasa Reyes</DialogTitle>
            <DialogDescription>
              Use a finger, a pen or the mouse. You can change it until you
              send.
            </DialogDescription>
          </DialogHeader>
          <SignaturePad strokes={draft} onStrokesChange={setDraft} />
          <DialogFooter>
            <Button variant='outline' onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!isSigned(draft)} onClick={place}>
              Place signature
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

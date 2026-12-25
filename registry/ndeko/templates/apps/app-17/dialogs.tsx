'use client';

import { UndoIcon } from '@/registry/ndeko/lib/icons';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/registry/ndeko/ui/alert-dialog';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments } from '@/registry/ndeko/ui/segments';

import { REASONS } from './data';
import {
  currentOf,
  leftOf,
  withDisputeAccepted,
  withPayout,
  withRefund,
  type DeskProps,
  type Payment,
} from './model';
import { moneyOf } from './money';

const REASON_SEGMENTS = REASONS.map((reason) => ({
  value: reason,
  label: reason,
}));

function refundableOf(payment: Payment | undefined) {
  if (!payment) {
    return 0;
  }
  return leftOf(payment);
}

export function RefundDialog({ desk, setDesk }: DeskProps) {
  const { isRefunding, amount, error, reason } = desk;
  const payment = currentOf(desk);
  const left = refundableOf(payment);

  function changeOpen(isOpen: boolean) {
    setDesk((current) => ({ ...current, isRefunding: isOpen }));
  }

  function changeAmount(next: string) {
    setDesk((current) => ({ ...current, amount: next, error: null }));
  }

  function changeReason(next: string) {
    setDesk((current) => ({ ...current, reason: next }));
  }

  function send(event: React.FormEvent) {
    event.preventDefault();
    setDesk(withRefund);
  }

  return (
    <Dialog open={isRefunding} onOpenChange={changeOpen}>
      <DialogContent className='max-w-sm'>
        <form noValidate onSubmit={send} className='flex flex-col gap-5'>
          <DialogHeader>
            <DialogTitle>Refund {payment?.who}</DialogTitle>
            <DialogDescription>
              Up to {moneyOf(left)} can go back, on the card they paid with.
            </DialogDescription>
          </DialogHeader>
          <Field invalid={error !== null} className='gap-0'>
            <FieldLabel className='mb-1.5'>Amount in dollars</FieldLabel>
            <Input
              inputMode='decimal'
              autoComplete='off'
              value={amount}
              onValueChange={changeAmount}
              className='tabular-nums'
            />
            <ErrorPresence error={error} />
          </Field>
          <div className='flex flex-col items-start gap-1.5'>
            <span className='text-[13px] font-medium'>Reason</span>
            <Segments
              label='Reason'
              value={reason}
              segments={REASON_SEGMENTS}
              onValueChange={changeReason}
            />
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => changeOpen(false)}>
              Keep the payment
            </Button>
            <Button type='submit' variant='destructive'>
              <UndoIcon />
              Refund
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AcceptDialog({ desk, setDesk }: DeskProps) {
  function changeOpen(isOpen: boolean) {
    setDesk((current) => ({ ...current, isAccepting: isOpen }));
  }

  return (
    <AlertDialog open={desk.isAccepting} onOpenChange={changeOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Accept this dispute</AlertDialogTitle>
          <AlertDialogDescription>
            The customer gets the whole amount back, and you can no longer send
            documents.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it open</AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            onClick={() => setDesk(withDisputeAccepted)}
          >
            <UndoIcon />
            Accept and refund
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function PayoutDialog({ desk, setDesk }: DeskProps) {
  function changeOpen(isOpen: boolean) {
    setDesk((current) => ({ ...current, isPayingOut: isOpen }));
  }

  return (
    <AlertDialog open={desk.isPayingOut} onOpenChange={changeOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Pay out to account ending 0618</AlertDialogTitle>
          <AlertDialogDescription>
            The whole balance leaves now and arrives Thursday. Refunds wait
            until new payments come in.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <p className='text-2xl font-semibold tabular-nums'>
          {moneyOf(desk.available)}
        </p>
        <AlertDialogFooter>
          <AlertDialogCancel>Not now</AlertDialogCancel>
          <AlertDialogAction onClick={() => setDesk(withPayout)}>
            Pay out
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

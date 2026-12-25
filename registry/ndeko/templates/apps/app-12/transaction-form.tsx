'use client';

import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { ChoiceMenu } from './choice-menu';
import { ACCOUNTS } from './data';
import {
  changeDirection,
  changeDraft,
  saveDraft,
  stopAdding,
  type AccountId,
  type Category,
  type Direction,
  type LedgerProps,
} from './model';
import { CATEGORY_CHOICES } from './transactions';

const DIRECTIONS: Segment<Direction>[] = [
  { value: 'out', label: 'Spent' },
  { value: 'in', label: 'Received' },
];

const ACCOUNT_CHOICES = ACCOUNTS.map((account) => ({
  value: account.id,
  label: account.name,
}));

export function TransactionForm({ ledger, setLedger }: LedgerProps) {
  const { draft } = ledger;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setLedger(saveDraft);
  }

  function changeOpen(isOpen: boolean) {
    if (!isOpen) {
      setLedger(stopAdding);
    }
  }

  function pickDirection(direction: Direction) {
    setLedger((current) => changeDirection(current, direction));
  }

  function changePayee(payee: string) {
    setLedger((current) => changeDraft(current, { payee, payeeError: null }));
  }

  function changeAmount(amount: string) {
    setLedger((current) => changeDraft(current, { amount, amountError: null }));
  }

  function changeCategory(category: Category) {
    setLedger((current) => changeDraft(current, { category }));
  }

  function changeAccount(account: AccountId) {
    setLedger((current) => changeDraft(current, { account }));
  }

  return (
    <Dialog open={ledger.isAdding} onOpenChange={changeOpen}>
      <DialogContent className='max-w-sm'>
        <DialogHeader>
          <DialogTitle>Add a transaction</DialogTitle>
          <DialogDescription>
            It is dated today and counts in the budget at once.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
          <Segments
            label='Direction'
            value={draft.direction}
            segments={DIRECTIONS}
            onValueChange={pickDirection}
          />
          <Field invalid={draft.payeeError !== null} className='gap-0'>
            <FieldLabel className='mb-1.5'>Who with</FieldLabel>
            <Input
              value={draft.payee}
              placeholder='Greenbasket Market'
              autoComplete='off'
              onValueChange={changePayee}
            />
            <ErrorPresence error={draft.payeeError} />
          </Field>
          <Field invalid={draft.amountError !== null} className='gap-0'>
            <FieldLabel className='mb-1.5'>Amount in dollars</FieldLabel>
            <Input
              value={draft.amount}
              placeholder='24.50'
              inputMode='decimal'
              autoComplete='off'
              onValueChange={changeAmount}
            />
            <ErrorPresence error={draft.amountError} />
          </Field>
          <div className='grid grid-cols-2 gap-2'>
            <ChoiceMenu
              label='Category'
              value={draft.category}
              choices={CATEGORY_CHOICES}
              onChange={changeCategory}
              className='w-full'
            />
            <ChoiceMenu
              label='Account'
              value={draft.account}
              choices={ACCOUNT_CHOICES}
              onChange={changeAccount}
              className='w-full'
            />
          </div>
          <div className='flex justify-end gap-2'>
            <Button variant='ghost' onClick={() => setLedger(stopAdding)}>
              Cancel
            </Button>
            <Button type='submit'>Add</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

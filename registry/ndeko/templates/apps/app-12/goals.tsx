'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import { moneyOf } from './format';
import {
  addToGoal,
  closeGoal,
  freeMoneyOf,
  goalRowsOf,
  openGoal,
  type GoalRow,
  type LedgerProps,
} from './model';
import { CARD, Meter, PageTitle } from './parts';

function GoalForm({ ledger, setLedger }: LedgerProps) {
  const { goalAmount, goalError } = ledger;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setLedger(addToGoal);
  }

  function changeAmount(text: string) {
    setLedger((current) => ({
      ...current,
      goalAmount: text,
      goalError: null,
    }));
  }

  return (
    <form noValidate onSubmit={submit} className='flex flex-col gap-3'>
      <Field invalid={goalError !== null} className='gap-0'>
        <FieldLabel className='mb-1.5'>Amount from Everyday</FieldLabel>
        <Input
          value={goalAmount}
          placeholder='50'
          inputMode='decimal'
          autoComplete='off'
          onValueChange={changeAmount}
        />
        <ErrorPresence error={goalError} />
      </Field>
      <div className='flex gap-2'>
        <Button type='submit'>Set aside</Button>
        <Button variant='ghost' onClick={() => setLedger(closeGoal)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function GoalCard({ row, ledger, setLedger }: LedgerProps & { row: GoalRow }) {
  const isOpen = ledger.openGoal === row.id;

  return (
    <li className={cn(CARD, 'flex flex-col gap-4 p-4')}>
      <div className='flex items-start justify-between gap-3'>
        <div className='flex min-w-0 flex-col gap-0.5'>
          <h2 className='text-sm font-medium text-balance'>{row.name}</h2>
          <p className='text-muted-foreground text-xs'>For {row.due}</p>
        </div>
        {row.isReached && <Badge variant='success'>Reached</Badge>}
      </div>
      <div className='flex flex-col gap-2'>
        <Meter share={row.share} />
        <div className='text-muted-foreground flex justify-between gap-2 text-xs tabular-nums'>
          <span>{row.saved}</span>
          <span>{row.left}</span>
        </div>
      </div>
      {isOpen && <GoalForm ledger={ledger} setLedger={setLedger} />}
      {!isOpen && (
        <Button
          variant='outline'
          className='self-start'
          data-goal={row.id}
          disabled={row.isReached}
          onClick={() => setLedger((current) => openGoal(current, row.id))}
        >
          Set money aside
        </Button>
      )}
    </li>
  );
}

export function GoalsPage({ ledger, setLedger }: LedgerProps) {
  const free = moneyOf(freeMoneyOf(ledger));

  return (
    <>
      <PageTitle title='Goals' line={`Everyday holds ${free} today`} />
      <ul className='grid items-start gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3'>
        {goalRowsOf(ledger).map((row) => (
          <GoalCard
            key={row.id}
            row={row}
            ledger={ledger}
            setLedger={setLedger}
          />
        ))}
      </ul>
    </>
  );
}

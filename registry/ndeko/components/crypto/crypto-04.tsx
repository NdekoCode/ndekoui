'use client';

import { useState } from 'react';

import { HistoryIcon } from '@/registry/ndeko/lib/icons';
import { shortAddressOf } from '@/registry/ndeko/ui/address-text';
import { AmountInput, numberOf } from '@/registry/ndeko/ui/amount-input';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';

import {
  CONTACTS,
  LOOKALIKE_ADDRESS,
  addressReportOf,
  canContinueWith,
  type AddressReport,
} from './_parts/contacts';
import {
  Callout,
  DetailRow,
  Illustrative,
  LINK_ROW,
  Outcome,
  Panel,
  morphStateOf,
  useWork,
  type CalloutTone,
} from './_parts/panel';
import {
  networkOf,
  tokenAmountOf,
  tokenOf,
  usdOf,
  valueOf,
} from './_parts/wallet';

const SEND_MS = 1500;

const FEE_USD = 1.24;

const TOKEN = tokenOf('TRN');

const NETWORK = networkOf('tarnway');

const PICKS = CONTACTS.slice(0, 2);

const MOST_TO_SEND = TOKEN.balance - FEE_USD / TOKEN.price;

type Step = 'to' | 'amount' | 'review' | 'sent';

const STEP_WORDS: Record<Step, string> = {
  to: 'Step 1 of 3, who receives it',
  amount: 'Step 2 of 3, how much',
  review: 'Step 3 of 3, last check',
  sent: 'On its way',
};

const REPORT_TONE: Record<AddressReport['kind'], CalloutTone> = {
  empty: 'info',
  invalid: 'info',
  lookalike: 'danger',
  known: 'success',
  new: 'warning',
};

function reportWordsOf(report: AddressReport) {
  switch (report.kind) {
    case 'empty':
      return 'Paste an address or pick one below.';
    case 'invalid':
      return `${report.problem}.`;
    case 'lookalike':
      return `This looks like ${report.name}, but the middle is different. Someone may have planted it in your history.`;
    case 'known':
      return `This is ${report.name}, from your address book.`;
    case 'new':
      return 'You have never sent to this address. Compare it with the source once more.';
  }
}

function receiverOf(report: AddressReport) {
  if (report.kind === 'known') {
    return report.name;
  }
  return 'New address';
}

function amountProblemOf(count: number) {
  if (count <= 0) {
    return null;
  }
  if (count > TOKEN.balance) {
    return 'Not enough TRN';
  }
  const cost = count * TOKEN.price + FEE_USD;
  if (cost > valueOf(TOKEN)) {
    return 'Keep a little TRN aside for the network fee';
  }
  return null;
}

type PickRowProps = {
  name: string;
  address: string;
  icon: React.ReactNode;
  onPick: (address: string) => void;
};

function PickRow({ name, address, icon, onPick }: PickRowProps) {
  return (
    <button type='button' className={LINK_ROW} onClick={() => onPick(address)}>
      {icon}
      <span className='min-w-0 flex-1 truncate text-[13px] font-medium'>
        {name}
      </span>
      <span className='text-muted-foreground font-mono text-xs'>
        {shortAddressOf(address)}
      </span>
    </button>
  );
}

type ToStepProps = {
  address: string;
  report: AddressReport;
  onAddressChange: (address: string) => void;
  onContinue: () => void;
};

function ToStep({ address, report, onAddressChange, onContinue }: ToStepProps) {
  const canContinue = canContinueWith(report);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canContinue) {
      onContinue();
    }
  }

  return (
    <form className='flex flex-col gap-4' onSubmit={submit}>
      <Field className='gap-1.5'>
        <FieldLabel>To</FieldLabel>
        <Input
          placeholder='trn1…'
          autoComplete='off'
          spellCheck={false}
          className='font-mono'
          value={address}
          onValueChange={onAddressChange}
        />
      </Field>
      <div aria-live='polite'>
        <Callout tone={REPORT_TONE[report.kind]}>
          {reportWordsOf(report)}
        </Callout>
      </div>
      <div className='-mx-2.5 flex flex-col gap-0.5'>
        {PICKS.map((contact) => (
          <PickRow
            key={contact.address}
            name={contact.name}
            address={contact.address}
            icon={<Avatar seed={contact.name} className='size-6' />}
            onPick={onAddressChange}
          />
        ))}
        <PickRow
          name='Last received dust'
          address={LOOKALIKE_ADDRESS}
          icon={
            <HistoryIcon className='text-muted-foreground mx-1 size-4 shrink-0' />
          }
          onPick={onAddressChange}
        />
      </div>
      <Button
        type='submit'
        size='lg'
        className='w-full'
        disabled={!canContinue}
      >
        Choose the amount
      </Button>
    </form>
  );
}

type AmountStepProps = {
  amount: string;
  onAmountChange: (amount: string) => void;
  onBack: () => void;
  onReview: () => void;
};

function AmountStep({
  amount,
  onAmountChange,
  onBack,
  onReview,
}: AmountStepProps) {
  const count = numberOf(amount);
  const problem = amountProblemOf(count);
  const hasProblem = problem !== null;
  const canReview = count > 0 && !hasProblem;

  return (
    <>
      <AmountInput
        className='py-4'
        label='Amount to send'
        value={amount}
        onValueChange={onAmountChange}
        symbol='TRN'
        price={TOKEN.price}
        balance={MOST_TO_SEND}
        invalid={hasProblem}
      />
      <p
        aria-live='polite'
        className='text-muted-foreground text-center text-xs'
      >
        {problem ?? 'Goes out on Tarnway'}
      </p>
      <div className='flex gap-2'>
        <Button type='button' variant='outline' size='lg' onClick={onBack}>
          Back
        </Button>
        <Button
          type='button'
          size='lg'
          className='flex-1'
          disabled={!canReview}
          onClick={onReview}
        >
          Review
        </Button>
      </div>
      <Illustrative />
    </>
  );
}

type ReviewStepProps = {
  address: string;
  receiver: string;
  count: number;
  isSending: boolean;
  onBack: () => void;
  onSend: () => void;
};

function ReviewStep({
  address,
  receiver,
  count,
  isSending,
  onBack,
  onSend,
}: ReviewStepProps) {
  const sent = tokenAmountOf(count, 'TRN');

  return (
    <>
      <div className='flex flex-col gap-2.5'>
        <DetailRow label='Amount'>{sent}</DetailRow>
        <DetailRow label='Worth'>{usdOf(count * TOKEN.price)}</DetailRow>
        <DetailRow label='To'>{receiver}</DetailRow>
        <DetailRow label='Network fee'>{usdOf(FEE_USD)}</DetailRow>
      </div>
      <p className='bg-foreground/[0.03] rounded-lg p-3 font-mono text-[13px] break-all'>
        {address}
      </p>
      <Callout tone='warning'>
        Nobody can bring this back once it is sent. Read the address in full
        first.
      </Callout>
      <div className='flex gap-2'>
        <Button
          type='button'
          variant='outline'
          size='lg'
          disabled={isSending}
          onClick={onBack}
        >
          Back
        </Button>
        <MorphButton
          type='button'
          state={morphStateOf(isSending)}
          labels={{ idle: `Send ${sent}`, busy: 'Sending', done: 'Sent' }}
          size='lg'
          className='flex-1'
          onClick={onSend}
        />
      </div>
    </>
  );
}

export default function Crypto04() {
  const [step, setStep] = useState<Step>('to');
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('');
  const sending = useWork(SEND_MS, () => setStep('sent'));
  const report = addressReportOf(address, NETWORK);
  const receiver = receiverOf(report);
  const count = numberOf(amount);
  const sent = tokenAmountOf(count, 'TRN');

  function restart() {
    setAddress('');
    setAmount('');
    setStep('to');
  }

  return (
    <Panel title='Send TRN' hint={STEP_WORDS[step]}>
      {step === 'to' && (
        <ToStep
          address={address}
          report={report}
          onAddressChange={setAddress}
          onContinue={() => setStep('amount')}
        />
      )}
      {step === 'amount' && (
        <AmountStep
          amount={amount}
          onAmountChange={setAmount}
          onBack={() => setStep('to')}
          onReview={() => setStep('review')}
        />
      )}
      {step === 'review' && (
        <ReviewStep
          address={address}
          receiver={receiver}
          count={count}
          isSending={sending.isWorking}
          onBack={() => setStep('amount')}
          onSend={sending.start}
        />
      )}
      {step === 'sent' && (
        <Outcome
          tone='success'
          title='Transfer sent'
          text={`${sent} to ${receiver}. It is final in about 2 minutes.`}
        >
          <Button type='button' variant='outline' onClick={restart}>
            Send another transfer
          </Button>
        </Outcome>
      )}
    </Panel>
  );
}

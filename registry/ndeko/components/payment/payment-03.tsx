'use client';

import { useId, useState } from 'react';
import { toast } from 'sonner';

import {
  BankIcon,
  CreditCardIcon,
  LoaderCircleIcon,
  Trash2Icon,
} from '@/registry/ndeko/lib/icons';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { RadioGroup, RadioGroupItem } from '@/registry/ndeko/ui/radio-group';

import { CARD_BRANDS, CardMark, type CardBrand } from './_parts/card';
import { Confirm } from './_parts/confirm';
import { EmptyNote, Panel, useWork } from './_parts/panel';

const REMOVE_MS = 700;

type Method = {
  id: string;
  name: string;
  detail: string;
  card?: CardBrand;
  warning?: string;
  isExpired?: boolean;
};

const METHODS: readonly Method[] = [
  {
    id: 'visa',
    name: 'Visa ending in 4242',
    detail: 'Expires 11 / 31',
    card: CARD_BRANDS.visa,
  },
  {
    id: 'mastercard',
    name: 'Mastercard ending in 4444',
    detail: 'Expires 01 / 27',
    card: CARD_BRANDS.mastercard,
    warning: 'Expires next month',
  },
  {
    id: 'bank',
    name: 'Alderbank account',
    detail: 'Ends in 0871, takes 2 days',
  },
  {
    id: 'amex',
    name: 'American Express ending in 0005',
    detail: 'Expired 08 / 26',
    card: CARD_BRANDS.americanExpress,
    warning: 'Expired',
    isExpired: true,
  },
];

const FIRST_ID = METHODS[0].id;

const ROW =
  'bg-foreground/[0.03] has-data-checked:bg-foreground/[0.07] flex items-center gap-3 rounded-lg p-3 transition-colors duration-150';

function nextDefaultOf(kept: readonly Method[], currentId: string) {
  const isStillThere = kept.some((method) => method.id === currentId);
  if (isStillThere) {
    return currentId;
  }
  const usable = kept.find((method) => !method.isExpired);
  return usable?.id ?? '';
}

function removeWordsOf(name: string, isDefault: boolean) {
  if (isDefault) {
    return `${name} pays your next bill. The next method in the list takes over.`;
  }
  return `${name} will no longer be offered at checkout.`;
}

type MethodRowProps = {
  method: Method;
  isDefault: boolean;
  isRemoving: boolean;
  disabled: boolean;
  onRemove: () => void;
};

function MethodRow({
  method,
  isDefault,
  isRemoving,
  disabled,
  onRemove,
}: MethodRowProps) {
  const itemId = useId();

  return (
    <li className={ROW}>
      <RadioGroupItem
        id={itemId}
        value={method.id}
        disabled={method.isExpired}
      />
      {method.card && <CardMark card={method.card} />}
      {!method.card && (
        <BankIcon className='text-muted-foreground size-4 w-6 shrink-0' />
      )}
      <label
        htmlFor={itemId}
        className='flex min-w-0 flex-1 cursor-pointer flex-col'
      >
        <span className='text-[13px] font-medium'>{method.name}</span>
        <span className='text-muted-foreground truncate text-xs tabular-nums'>
          {method.detail}
        </span>
      </label>
      {isDefault && (
        <Badge variant='secondary' className='max-sm:hidden'>
          Default
        </Badge>
      )}
      {method.warning && (
        <Badge variant='warning' className='max-sm:hidden'>
          {method.warning}
        </Badge>
      )}
      <Button
        type='button'
        variant='ghost'
        size='icon-sm'
        aria-label={`Remove ${method.name}`}
        className='text-muted-foreground'
        disabled={disabled}
        onClick={onRemove}
      >
        {isRemoving && <LoaderCircleIcon className='size-3.5 animate-spin' />}
        {!isRemoving && <Trash2Icon className='size-3.5' />}
      </Button>
    </li>
  );
}

export default function Payment03() {
  const [kept, setKept] = useState(METHODS);
  const [pickedId, setPickedId] = useState(FIRST_ID);
  const [target, setTarget] = useState(METHODS[0]);
  const [isAsking, setIsAsking] = useState(false);
  const isEmpty = kept.length === 0;

  const removing = useWork(REMOVE_MS, () => {
    const next = kept.filter((method) => method.id !== target.id);
    setPickedId(nextDefaultOf(next, pickedId));
    setKept(next);
    toast.success('Payment method removed');
  });

  function askToRemove(method: Method) {
    setTarget(method);
    setIsAsking(true);
  }

  function restore() {
    setKept(METHODS);
    setPickedId(FIRST_ID);
  }

  return (
    <Panel
      title='Payment methods'
      hint='The selected one pays your next bill.'
      className='max-w-lg'
    >
      {isEmpty && (
        <EmptyNote
          icon={<CreditCardIcon />}
          title='No payment method'
          hint='Add one so that your next bill can be paid.'
        >
          <Button type='button' variant='outline' onClick={restore}>
            Restore the example
          </Button>
        </EmptyNote>
      )}
      {!isEmpty && (
        <RadioGroup
          aria-label='Default payment method'
          className='grid-cols-1'
          value={pickedId}
          onValueChange={(next: string) => setPickedId(next)}
        >
          <ul className='flex flex-col gap-1.5'>
            {kept.map((method) => (
              <MethodRow
                key={method.id}
                method={method}
                isDefault={method.id === pickedId}
                isRemoving={removing.isWorking && method.id === target.id}
                disabled={removing.isWorking}
                onRemove={() => askToRemove(method)}
              />
            ))}
          </ul>
        </RadioGroup>
      )}
      <Confirm
        isOpen={isAsking}
        title='Remove this method?'
        text={removeWordsOf(target.name, target.id === pickedId)}
        action='Remove'
        onClose={() => setIsAsking(false)}
        onConfirm={removing.start}
      />
    </Panel>
  );
}

'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';

import {
  CardGlyph,
  CardMark,
  EXAMPLE_CARD,
  cardOf,
  codeAfter,
  codeErrorOf,
  digitsOf,
  expiryAfter,
  expiryErrorOf,
  numberAfter,
  numberErrorOf,
} from './_parts/card';
import { Outcome, Panel, morphStateOf, useWork } from './_parts/panel';

const SAVE_MS = 1200;

const FACE =
  'bg-primary text-primary-foreground absolute inset-0 flex flex-col rounded-xl p-5 backface-hidden inset-ring inset-ring-white/10';

const CARD =
  'relative aspect-[1.586] w-full transition-[rotate] duration-500 ease-(--ease-out-strong) transform-3d motion-reduce:duration-0';

const EMPTY_NUMBER = '•••• •••• •••• ••••';

type Draft = {
  number: string;
  name: string;
  expiry: string;
  code: string;
};

type Errors = Record<keyof Draft, string | null>;

const EMPTY_DRAFT: Draft = { number: '', name: '', expiry: '', code: '' };

const NO_ERRORS: Errors = {
  number: null,
  name: null,
  expiry: null,
  code: null,
};

function nameErrorOf(name: string) {
  if (name.trim() === '') {
    return 'Enter the name on the card';
  }
  return null;
}

function errorsOf(draft: Draft): Errors {
  return {
    number: numberErrorOf(draft.number),
    name: nameErrorOf(draft.name),
    expiry: expiryErrorOf(draft.expiry),
    code: codeErrorOf(draft.code, draft.number),
  };
}

function isClear(errors: Errors) {
  return Object.values(errors).every((error) => error === null);
}

function shownErrorsOf(draft: Draft, hasTried: boolean) {
  if (hasTried) {
    return errorsOf(draft);
  }
  return NO_ERRORS;
}

function textOr(value: string, fallback: string) {
  return value.trim() || fallback;
}

function turnOf(isTurned: boolean) {
  if (isTurned) {
    return 'rotate-y-180';
  }
  return 'rotate-y-0';
}

type CardPreviewProps = {
  draft: Draft;
  isTurned: boolean;
};

function CardPreview({ draft, isTurned }: CardPreviewProps) {
  const card = cardOf(draft.number);
  const missing = EMPTY_NUMBER.slice(draft.number.length);

  return (
    <div
      aria-hidden='true'
      className='mx-auto w-full max-w-80 perspective-distant'
    >
      <div className={cn(CARD, turnOf(isTurned))}>
        <div className={FACE}>
          <div className='flex items-start justify-between'>
            <span className='h-7 w-9 rounded-md bg-white/25 inset-ring inset-ring-white/20' />
            {card && <CardMark card={card} className='h-6 w-9' />}
          </div>
          <p className='mt-auto font-mono text-base whitespace-nowrap tabular-nums sm:text-lg'>
            {draft.number}
            {missing}
          </p>
          <div className='mt-3 flex items-end justify-between gap-4 text-xs'>
            <span className='min-w-0 truncate'>
              {textOr(draft.name, 'Name on card')}
            </span>
            <span className='shrink-0 tabular-nums'>
              {textOr(draft.expiry, 'MM / YY')}
            </span>
          </div>
        </div>
        <div className={cn(FACE, 'rotate-y-180 px-0')}>
          <span className='h-9 w-full bg-black/40' />
          <div className='mt-4 flex items-center justify-end gap-3 px-5 text-xs'>
            <span className='opacity-80'>Security code</span>
            <span className='rounded-md bg-white px-2.5 py-1 font-mono text-black tabular-nums'>
              {textOr(draft.code, '•••')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Payment01() {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [isTurned, setIsTurned] = useState(false);
  const [hasTried, setHasTried] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const saving = useWork(SAVE_MS, () => setIsSaved(true));
  const errors = shownErrorsOf(draft, hasTried);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasTried(true);
    if (isClear(errorsOf(draft))) {
      saving.start();
    }
  }

  function restart() {
    setDraft(EMPTY_DRAFT);
    setHasTried(false);
    setIsSaved(false);
  }

  if (isSaved) {
    const ending = digitsOf(draft.number).slice(-4);
    return (
      <Panel title='Add a card'>
        <Outcome
          tone='success'
          title='Card added'
          text={`The card ending in ${ending} is ready to use.`}
        >
          <Button type='button' variant='outline' onClick={restart}>
            Add another card
          </Button>
        </Outcome>
      </Panel>
    );
  }

  return (
    <Panel
      title='Add a card'
      hint={`Try ${EXAMPLE_CARD}, any future date and any code.`}
    >
      <CardPreview draft={draft} isTurned={isTurned} />
      <form noValidate className='flex flex-col gap-3.5' onSubmit={submit}>
        <Field invalid={errors.number !== null} className='gap-0'>
          <FieldLabel className='mb-1.5'>Card number</FieldLabel>
          <div className='relative'>
            <Input
              inputMode='numeric'
              autoComplete='cc-number'
              placeholder='1234 1234 1234 1234'
              className='pe-10 tabular-nums'
              value={draft.number}
              onValueChange={(typed) =>
                setDraft({ ...draft, number: numberAfter(typed) })
              }
            />
            <span className='pointer-events-none absolute inset-y-0 end-3 flex items-center'>
              <CardGlyph card={cardOf(draft.number)} />
            </span>
          </div>
          <ErrorPresence error={errors.number} />
        </Field>
        <Field invalid={errors.name !== null} className='gap-0'>
          <FieldLabel className='mb-1.5'>Name on card</FieldLabel>
          <Input
            autoComplete='cc-name'
            placeholder='Ines Varga'
            value={draft.name}
            onValueChange={(typed) => setDraft({ ...draft, name: typed })}
          />
          <ErrorPresence error={errors.name} />
        </Field>
        <div className='grid grid-cols-2 items-start gap-3'>
          <Field invalid={errors.expiry !== null} className='gap-0'>
            <FieldLabel className='mb-1.5'>Expiry date</FieldLabel>
            <Input
              inputMode='numeric'
              autoComplete='cc-exp'
              placeholder='MM / YY'
              className='tabular-nums'
              value={draft.expiry}
              onValueChange={(typed) =>
                setDraft({
                  ...draft,
                  expiry: expiryAfter(typed, draft.expiry),
                })
              }
            />
            <ErrorPresence error={errors.expiry} />
          </Field>
          <Field invalid={errors.code !== null} className='gap-0'>
            <FieldLabel className='mb-1.5'>Security code</FieldLabel>
            <Input
              inputMode='numeric'
              autoComplete='cc-csc'
              placeholder='123'
              className='tabular-nums'
              value={draft.code}
              onFocus={() => setIsTurned(true)}
              onBlur={() => setIsTurned(false)}
              onValueChange={(typed) =>
                setDraft({ ...draft, code: codeAfter(typed, draft.number) })
              }
            />
            <ErrorPresence error={errors.code} />
          </Field>
        </div>
        <MorphButton
          type='submit'
          state={morphStateOf(saving.isWorking)}
          labels={{
            idle: 'Add card',
            busy: 'Checking the card',
            done: 'Card added',
          }}
          size='lg'
          className='w-full'
        />
      </form>
    </Panel>
  );
}

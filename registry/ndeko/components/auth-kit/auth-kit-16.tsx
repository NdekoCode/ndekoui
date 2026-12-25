'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { ChevronsUpDownIcon, PhoneIcon } from '@/registry/ndeko/lib/icons';
import { CONTROL_RECIPE, CONTROL_SIZES } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  ErrorPresence,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/registry/ndeko/ui/command';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';
import { SelectedMark } from '@/registry/ndeko/ui/selected-mark';

import { CodeCheckField, useCodeCheck } from './_parts/code-check';
import { DoneStep } from './_parts/done-step';
import { PreviewNote } from './_parts/preview-note';
import { ResendAction } from './_parts/resend-action';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const WORK_MS = 1000;

const PREVIEW_CODE = '731904';

const TRIGGER = 'flex w-auto shrink-0 items-center gap-1.5 px-2.5 tabular-nums';

const COUNTRY_CODE =
  'bg-foreground/[0.06] flex h-5 w-7 shrink-0 items-center justify-center rounded-sm text-[11px] font-medium';

type Country = {
  code: string;
  name: string;
  dial: string;
  digits: number;
  example: string;
};

const FRANCE: Country = {
  code: 'FR',
  name: 'France',
  dial: '+33',
  digits: 9,
  example: '600 000 000',
};

const COUNTRIES: Country[] = [
  {
    code: 'BE',
    name: 'Belgium',
    dial: '+32',
    digits: 9,
    example: '470 000 000',
  },
  {
    code: 'BR',
    name: 'Brazil',
    dial: '+55',
    digits: 11,
    example: '110 000 000 00',
  },
  {
    code: 'CA',
    name: 'Canada',
    dial: '+1',
    digits: 10,
    example: '555 010 000 0',
  },
  {
    code: 'CD',
    name: 'DR Congo',
    dial: '+243',
    digits: 9,
    example: '810 000 000',
  },
  FRANCE,
  {
    code: 'IN',
    name: 'India',
    dial: '+91',
    digits: 10,
    example: '900 000 000 0',
  },
  {
    code: 'KE',
    name: 'Kenya',
    dial: '+254',
    digits: 9,
    example: '700 000 000',
  },
  {
    code: 'RW',
    name: 'Rwanda',
    dial: '+250',
    digits: 9,
    example: '780 000 000',
  },
  {
    code: 'SN',
    name: 'Senegal',
    dial: '+221',
    digits: 9,
    example: '770 000 000',
  },
  {
    code: 'ES',
    name: 'Spain',
    dial: '+34',
    digits: 9,
    example: '600 000 000',
  },
];

type Step = 'phone' | 'code' | 'done';

function digitsOf(text: string) {
  return text.replace(/[^0-9]/g, '');
}

function nationalNumberOf(text: string, country: Country) {
  const withoutTrunk = digitsOf(text).replace(/^0+/, '');
  const digits = withoutTrunk.slice(0, country.digits);
  const groups = digits.match(/.{1,3}/g) ?? [];
  return groups.join(' ');
}

function phoneProblemOf(number: string, country: Country) {
  const count = digitsOf(number).length;
  if (count === 0) {
    return 'Enter your phone number';
  }
  if (count < country.digits) {
    return `Numbers in ${country.name} have ${country.digits} digits`;
  }
  return null;
}

type CountryPickerProps = {
  selected: Country;
  disabled: boolean;
  onPick: (country: Country) => void;
};

function CountryPicker({ selected, disabled, onPick }: CountryPickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  function pick(country: Country) {
    onPick(country);
    setIsOpen(false);
  }

  return (
    <Popover open={isOpen} onOpenChange={(next) => setIsOpen(next)}>
      <PopoverTrigger
        className={cn(CONTROL_RECIPE, CONTROL_SIZES.default, TRIGGER)}
        disabled={disabled}
        aria-label={`Country, ${selected.name} ${selected.dial}`}
      >
        <span className={COUNTRY_CODE}>{selected.code}</span>
        {selected.dial}
        <ChevronsUpDownIcon className='text-muted-foreground size-3.5 shrink-0' />
      </PopoverTrigger>
      <PopoverContent align='start' className='w-64 p-0'>
        <Command>
          <CommandInput placeholder='Find a country' />
          <CommandList>
            <CommandEmpty>No country matches.</CommandEmpty>
            <CommandGroup>
              {COUNTRIES.map((country) => (
                <CommandItem
                  key={country.code}
                  value={`${country.name} ${country.dial}`}
                  onSelect={() => pick(country)}
                >
                  <span className={COUNTRY_CODE}>{country.code}</span>
                  <span className='min-w-0 flex-1 truncate'>
                    {country.name}
                  </span>
                  <span className='text-muted-foreground tabular-nums'>
                    {country.dial}
                  </span>
                  {country.code === selected.code && (
                    <SelectedMark label='Selected' />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export default function AuthKit16() {
  const [step, setStep] = useState<Step>('phone');
  const [isSending, setIsSending] = useState(false);
  const [country, setCountry] = useState(FRANCE);
  const [number, setNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const check = useCodeCheck(PREVIEW_CODE, () => setStep('done'));
  const fullNumber = `${country.dial} ${number}`;

  useAfter(isSending, WORK_MS, () => {
    setIsSending(false);
    setStep('code');
  });

  function changeNumber(text: string) {
    setNumber(nationalNumberOf(text, country));
    setError(null);
  }

  function pickCountry(next: Country) {
    setCountry(next);
    setNumber(nationalNumberOf(number, next));
    setError(null);
  }

  function submitNumber(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) {
      return;
    }
    const problem = phoneProblemOf(number, country);
    setError(problem);
    setIsSending(problem === null);
  }

  function submitCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    check.submit();
  }

  function resend() {
    check.reset();
    toast.success('Another text would be on its way');
  }

  function openPhone() {
    check.reset();
    setStep('phone');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'phone' && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <PhoneIcon />
                </AuthMark>
              }
              title='Sign in with your phone'
            >
              We text you a code. Your operator may charge for the message.
            </AuthHead>
            <form
              noValidate
              onSubmit={submitNumber}
              className='flex flex-col gap-4'
            >
              <Field invalid={error !== null} className='gap-0'>
                <FieldLabel className='mb-1.5'>Phone number</FieldLabel>
                <div className='flex gap-2'>
                  <CountryPicker
                    selected={country}
                    disabled={isSending}
                    onPick={pickCountry}
                  />
                  <Input
                    type='tel'
                    inputMode='tel'
                    autoComplete='tel-national'
                    placeholder={country.example}
                    readOnly={isSending}
                    value={number}
                    onValueChange={changeNumber}
                    className='min-w-0 flex-1 tabular-nums'
                  />
                </div>
                <ErrorPresence error={error} />
              </Field>
              <SubmitButton
                label='Text me a code'
                workingLabel='Sending code'
                isWorking={isSending}
              />
            </form>
          </>
        )}
        {step === 'code' && (
          <>
            <AuthHead title='Enter the code we texted'>
              Sent to{' '}
              <span className='text-foreground whitespace-nowrap tabular-nums'>
                {fullNumber}
              </span>
            </AuthHead>
            <form
              noValidate
              onSubmit={submitCode}
              className='flex flex-col gap-4'
            >
              <CodeCheckField check={check} label='Six digit code' autoFocus />
              <SubmitButton
                label='Sign in'
                workingLabel='Checking'
                isWorking={check.isChecking}
              />
            </form>
            <div className='flex flex-col gap-2'>
              <ResendAction label='Text me again' onResend={resend} />
              <StepAction isQuiet onAction={openPhone}>
                Change the number
              </StepAction>
            </div>
            <PreviewNote
              text='This preview sends no text. The code it accepts is'
              secret={PREVIEW_CODE}
            />
          </>
        )}
        {step === 'done' && (
          <DoneStep
            title='Phone confirmed'
            action='Start again'
            onAction={openPhone}
          >
            <span className='whitespace-nowrap tabular-nums'>{fullNumber}</span>{' '}
            now signs you in to Halden.
          </DoneStep>
        )}
      </StepSwap>
    </AuthCard>
  );
}

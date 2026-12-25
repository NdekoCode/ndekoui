'use client';

import { useState } from 'react';

import { CheckIcon, HouseIcon, PencilIcon } from '@/registry/ndeko/lib/icons';
import {
  ErrorPresence,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import { ChoiceSelect } from './choice-select';
import { ChoiceChips, ColorChoice, COLORS } from './choices';
import {
  ADDRESS_HOST,
  addressProblemOf,
  INDUSTRIES,
  initialOf,
  isTaken,
  PRODUCT_NAME,
  SAVE_MS,
  SIZES,
  suggestionOf,
  takenProblemOf,
} from './data';
import { LogoField, LogoTile, useOwnedUrl } from './logo-field';
import {
  BrandLine,
  StepTitle,
  useDelay,
  useField,
  usePageFocus,
} from './parts';
import { requiredProblemOf, slugOf } from './rules';

type Step = 'form' | 'saved';

type RowProps = {
  label: string;
  line: string;
  children: React.ReactNode;
};

function Row({ label, line, children }: RowProps) {
  return (
    <div className='grid gap-3 py-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8'>
      <div className='flex flex-col gap-0.5'>
        <p className='text-[13px] font-medium'>{label}</p>
        <p className='text-muted-foreground text-xs text-pretty'>{line}</p>
      </div>
      <div className='min-w-0'>{children}</div>
    </div>
  );
}

export default function Auth11() {
  const [step, setStep] = useState<Step>('form');
  const [hasMoved, setHasMoved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [logo, setLogo] = useState<string | null>(null);
  const [isAddressOwn, setIsAddressOwn] = useState(false);
  const [size, setSize] = useState(SIZES[1]);
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [color, setColor] = useState(COLORS[0].value);
  const name = useField();
  const address = useField();
  const { focusProblem, focusTitle } = usePageFocus();
  const hasAddress = address.value !== '';
  const isAddressTaken = isTaken(address.value);
  const isAddressFree = hasAddress && !isAddressTaken;
  const suggestion = suggestionOf(address.value);
  const initial = initialOf(name.value);

  useOwnedUrl(logo);

  useDelay(isSaving, SAVE_MS, () => {
    setIsSaving(false);
    setHasMoved(true);
    setStep('saved');
  });

  function setAddress(next: string) {
    address.change(next);
    address.setError(takenProblemOf(next));
  }

  function changeName(next: string) {
    if (!isAddressOwn) {
      setAddress(slugOf(next));
    }
    name.change(next);
  }

  function changeAddress(next: string) {
    const lowered = next.toLowerCase();
    const cleaned = lowered.replace(/[^a-z0-9-]/g, '');
    setIsAddressOwn(cleaned !== '');
    setAddress(cleaned);
  }

  function takeSuggestion() {
    setIsAddressOwn(true);
    setAddress(suggestion);
    focusTitle();
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) {
      return;
    }
    const nameProblem = requiredProblemOf(name.value, 'Name your organisation');
    const addressProblem = addressProblemOf(address.value);
    name.setError(nameProblem);
    address.setError(addressProblem);
    if (nameProblem || addressProblem) {
      focusProblem();
      return;
    }
    setIsSaving(true);
  }

  return (
    <div
      data-auth-page='true'
      className='bg-sidebar text-foreground flex min-h-dvh w-full flex-col gap-8 px-4 py-6 sm:px-8'
    >
      <header className='mx-auto flex w-full max-w-3xl items-center justify-between gap-4'>
        <BrandLine name={PRODUCT_NAME}>
          <HouseIcon className='size-4' />
        </BrandLine>
        <p className='text-muted-foreground text-xs tabular-nums'>
          Step 2 of 3, your organisation
        </p>
      </header>
      <main className='relative mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center'>
        <StepSwap stepKey={step}>
          {step === 'form' && (
            <>
              <StepTitle
                title='Tell us about your organisation'
                takesFocus={hasMoved}
              >
                People you invite see this when they join.
              </StepTitle>
              <form
                noValidate
                onSubmit={submit}
                className='flex flex-col gap-6'
              >
                <div className='bg-card hairline-ring ring-border hairline-divide-y divide-border rounded-xl px-5'>
                  <Row
                    label='Logo'
                    line='Shown in the menu and on invitations.'
                  >
                    <LogoField
                      initial={initial}
                      color={color}
                      preview={logo}
                      onPreviewChange={setLogo}
                    />
                  </Row>
                  <Row label='Name' line='The name people know you by.'>
                    <Field invalid={name.error !== null} className='gap-0'>
                      <Input
                        aria-label='Organisation name'
                        autoComplete='organization'
                        placeholder='Tidewater'
                        readOnly={isSaving}
                        value={name.value}
                        onValueChange={changeName}
                      />
                      <ErrorPresence error={name.error} />
                    </Field>
                  </Row>
                  <Row
                    label='Address'
                    line='Where your team signs in. Letters, digits and hyphens.'
                  >
                    <Field invalid={address.error !== null} className='gap-0'>
                      <div className='flex items-center gap-2'>
                        <Input
                          aria-label='Organisation address'
                          autoComplete='off'
                          autoCapitalize='none'
                          spellCheck={false}
                          readOnly={isSaving}
                          value={address.value}
                          onValueChange={changeAddress}
                          className='min-w-0 flex-1'
                        />
                        <span className='text-muted-foreground shrink-0 text-xs'>
                          {`.${ADDRESS_HOST}`}
                        </span>
                      </div>
                      <ErrorPresence error={address.error} />
                      {isAddressTaken && (
                        <Button
                          type='button'
                          variant='link'
                          onClick={takeSuggestion}
                          className='mt-1 h-auto w-fit px-0 text-xs'
                        >
                          {`Use ${suggestion}`}
                        </Button>
                      )}
                      {isAddressFree && (
                        <p
                          aria-live='polite'
                          className='text-success-foreground flex items-center gap-1 pt-1.5 text-xs'
                        >
                          <CheckIcon className='size-3.5' />
                          This address is free
                        </p>
                      )}
                    </Field>
                  </Row>
                  <Row label='Size' line='Sets sensible limits for a start.'>
                    <ChoiceChips
                      label='How many people work here?'
                      options={SIZES}
                      value={size}
                      onValueChange={setSize}
                    />
                  </Row>
                  <Row
                    label='Field of work'
                    line='Picks the first templates you see.'
                  >
                    <ChoiceSelect
                      label='Field of work'
                      options={INDUSTRIES}
                      value={industry}
                      onValueChange={setIndustry}
                      className='sm:max-w-64'
                    />
                  </Row>
                  <Row label='Colour' line='Used behind the logo.'>
                    <ColorChoice
                      label='Pick one'
                      value={color}
                      onValueChange={setColor}
                    />
                  </Row>
                </div>
                <SubmitButton
                  label='Save and continue'
                  workingLabel='Saving'
                  isWorking={isSaving}
                  className='sm:ml-auto sm:w-48'
                />
              </form>
            </>
          )}
          {step === 'saved' && (
            <div className='bg-card hairline-ring ring-border mx-auto flex w-full max-w-sm flex-col items-center gap-5 rounded-xl p-8 text-center'>
              <LogoTile initial={initial} color={color} preview={logo} />
              <StepTitle title={`${name.value.trim()} is saved`} takesFocus>
                <p className='break-all'>
                  {`${address.value}.${ADDRESS_HOST}`}
                </p>
                <p>{`${size}, ${industry}`}</p>
              </StepTitle>
              <p className='text-muted-foreground text-xs'>
                Next you invite the people you work with.
              </p>
              <Button
                variant='outline'
                size='lg'
                onClick={() => setStep('form')}
                className='w-full'
              >
                <PencilIcon />
                Edit details
              </Button>
            </div>
          )}
        </StepSwap>
      </main>
    </div>
  );
}

'use client';

import { useState } from 'react';

import {
  ArrowLeftIcon,
  BookOpenIcon,
  Building2Icon,
  LightbulbIcon,
  PencilIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { StepSwap, SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { RadioGroup, RadioGroupItem } from '@/registry/ndeko/ui/radio-group';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { ChoiceChips } from './choices';
import { CREATE_MS, PRODUCT_NAME, ROLES, type Role, type RoleId } from './data';
import {
  BrandLine,
  StepTitle,
  TextField,
  useDelay,
  useField,
  usePageFocus,
} from './parts';
import { emailProblemOf, requiredProblemOf } from './rules';

type Step = 'choose' | 'form' | 'done';

const [FIRST_ROLE] = ROLES;

const ROLE_ICONS: Record<RoleId, Icon> = {
  teach: PencilIcon,
  learn: BookOpenIcon,
  school: Building2Icon,
};

function widthOf(step: Step) {
  if (step === 'choose') {
    return 'max-w-3xl';
  }
  return 'max-w-sm';
}

type RoleCardProps = {
  role: Role;
};

function RoleCard({ role }: RoleCardProps) {
  const RoleIcon = ROLE_ICONS[role.id];

  return (
    <label className='bg-card hairline-ring ring-border hover:ring-foreground/20 has-data-checked:bg-primary/[0.05] has-data-checked:ring-primary/50 has-focus-visible:ring-ring/25 group flex cursor-pointer items-start gap-4 rounded-xl p-4 transition-[background-color,box-shadow,scale] duration-150 active:scale-[0.99] has-focus-visible:ring-[3px] motion-reduce:active:scale-100 sm:flex-col sm:gap-6 sm:p-5'>
      <span className='flex w-full items-start justify-between gap-3 max-sm:contents'>
        <span
          aria-hidden='true'
          className='keycap-3d text-muted-foreground group-has-data-checked:text-primary-ink flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors duration-150'
        >
          <RoleIcon className='size-4.5' />
        </span>
        <RadioGroupItem value={role.id} className='mt-0.5 max-sm:order-last' />
      </span>
      <span className='flex min-w-0 flex-1 flex-col gap-1'>
        <span className='text-sm font-medium'>{role.label}</span>
        <span className='text-muted-foreground text-[13px] text-pretty'>
          {role.line}
        </span>
      </span>
    </label>
  );
}

type RoleCardsProps = {
  value: RoleId;
  onValueChange: (value: RoleId) => void;
};

function RoleCards({ value, onValueChange }: RoleCardsProps) {
  return (
    <RadioGroup
      aria-label='What brings you here?'
      value={value}
      onValueChange={onValueChange}
      className='grid gap-3 sm:grid-cols-3'
    >
      {ROLES.map((role) => (
        <RoleCard key={role.id} role={role} />
      ))}
    </RadioGroup>
  );
}

type ChosenRoleProps = {
  role: Role;
  isLocked: boolean;
  onChange: () => void;
};

function ChosenRole({ role, isLocked, onChange }: ChosenRoleProps) {
  const RoleIcon = ROLE_ICONS[role.id];

  return (
    <div className='bg-card hairline-ring ring-border flex items-center gap-3 rounded-xl p-2.5'>
      <span
        aria-hidden='true'
        className='keycap-3d text-primary-ink flex size-8 shrink-0 items-center justify-center rounded-md'
      >
        <RoleIcon className='size-4.5' />
      </span>
      <span className='min-w-0 flex-1 truncate text-[13px] font-medium'>
        {role.label}
      </span>
      <Button variant='ghost' size='sm' disabled={isLocked} onClick={onChange}>
        Change role
      </Button>
    </div>
  );
}

export default function Auth08() {
  const [step, setStep] = useState<Step>('choose');
  const [hasMoved, setHasMoved] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [roleId, setRoleId] = useState<RoleId>(FIRST_ROLE.id);
  const [choice, setChoice] = useState('');
  const detail = useField();
  const name = useField();
  const email = useField();
  const { focusProblem } = usePageFocus();
  const role = ROLES.find((known) => known.id === roleId) ?? FIRST_ROLE;

  useDelay(isCreating, CREATE_MS, () => {
    setIsCreating(false);
    setStep('done');
  });

  function openForm() {
    setHasMoved(true);
    detail.change('');
    setChoice(role.choices[0]);
    setStep('form');
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isCreating) {
      return;
    }
    const nameProblem = requiredProblemOf(name.value, 'Enter your name');
    const emailProblem = emailProblemOf(email.value);
    const detailProblem = requiredProblemOf(detail.value, role.detailProblem);
    const problems = [nameProblem, emailProblem, detailProblem];
    name.setError(nameProblem);
    email.setError(emailProblem);
    detail.setError(detailProblem);
    if (problems.some(Boolean)) {
      focusProblem();
      return;
    }
    setIsCreating(true);
  }

  return (
    <div
      data-auth-page='true'
      className='bg-sidebar text-foreground flex min-h-dvh w-full flex-col px-4 py-5 sm:px-8'
    >
      <header>
        <BrandLine name={PRODUCT_NAME}>
          <LightbulbIcon className='size-4' />
        </BrandLine>
      </header>
      <main className='flex flex-1 flex-col items-center justify-center py-10'>
        <div className={cn('w-full', widthOf(step))}>
          <AnimatedSize contentClassName='relative'>
            <StepSwap stepKey={step}>
              {step === 'choose' && (
                <>
                  <StepTitle
                    title={`What brings you to ${PRODUCT_NAME}?`}
                    takesFocus={hasMoved}
                    className='sm:items-center sm:text-center'
                  >
                    Pick one. The next screen asks only what that role needs.
                  </StepTitle>
                  <RoleCards value={roleId} onValueChange={setRoleId} />
                  <Button
                    size='lg'
                    onClick={openForm}
                    className='w-full sm:mx-auto sm:w-56'
                  >
                    Continue
                  </Button>
                </>
              )}
              {step === 'form' && (
                <>
                  <ChosenRole
                    role={role}
                    isLocked={isCreating}
                    onChange={() => setStep('choose')}
                  />
                  <StepTitle title={role.formTitle} takesFocus>
                    It takes about a minute.
                  </StepTitle>
                  <form
                    noValidate
                    onSubmit={submit}
                    className='flex flex-col gap-4'
                  >
                    <TextField
                      label='Your name'
                      autoComplete='name'
                      placeholder='Oriane Veldt'
                      field={name}
                      readOnly={isCreating}
                    />
                    <TextField
                      label='Email'
                      type='email'
                      autoComplete='email'
                      placeholder='name@school.example'
                      field={email}
                      readOnly={isCreating}
                    />
                    <TextField
                      label={role.detailLabel}
                      placeholder={role.detailPlaceholder}
                      field={detail}
                      readOnly={isCreating}
                    />
                    <ChoiceChips
                      label={role.choiceLabel}
                      options={role.choices}
                      value={choice}
                      onValueChange={setChoice}
                    />
                    <SubmitButton
                      label={role.submitLabel}
                      workingLabel='One moment'
                      isWorking={isCreating}
                    />
                  </form>
                </>
              )}
              {step === 'done' && (
                <>
                  <StatusOrb tone='success' />
                  <StepTitle title={`Welcome, ${name.value.trim()}`} takesFocus>
                    {role.doneLine}
                  </StepTitle>
                  <dl className='bg-foreground/[0.035] grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 rounded-lg p-4 text-[13px]'>
                    <dt className='text-muted-foreground'>
                      {role.detailLabel}
                    </dt>
                    <dd className='truncate text-right font-medium'>
                      {detail.value.trim()}
                    </dd>
                    <dt className='text-muted-foreground'>Email</dt>
                    <dd className='truncate text-right font-medium'>
                      {email.value.trim()}
                    </dd>
                    <dt className='text-muted-foreground'>Answer</dt>
                    <dd className='truncate text-right font-medium'>
                      {choice}
                    </dd>
                  </dl>
                  <Button
                    variant='outline'
                    size='lg'
                    onClick={() => setStep('choose')}
                    className='w-full'
                  >
                    <ArrowLeftIcon />
                    Start with another role
                  </Button>
                </>
              )}
            </StepSwap>
          </AnimatedSize>
        </div>
      </main>
    </div>
  );
}

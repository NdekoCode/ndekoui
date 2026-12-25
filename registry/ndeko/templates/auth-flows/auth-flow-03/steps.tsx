'use client';

import {
  ArrowLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  UsersIcon,
} from '@/registry/ndeko/lib/icons';
import { SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';

import { ChoiceChips, ColorChoice } from './choices';
import {
  ADDRESS_HOST,
  INVITE_CODE,
  ORGANISATION,
  SIZES,
  type Step,
} from './data';
import { PreviewNote, StepTitle, TextField } from './parts';
import { slugOf } from './rules';
import type { Session } from './session';

const WAY =
  'bg-card hairline-ring ring-border hover:ring-foreground/20 focus-visible:ring-ring/25 group flex w-full cursor-pointer items-center gap-4 rounded-xl p-4 text-left outline-none transition-[box-shadow,scale] duration-150 focus-visible:ring-[3px] active:scale-[0.99] motion-reduce:active:scale-100';

function addressLineOf(name: string) {
  const slug = slugOf(name);
  if (slug === '') {
    return `Your address will end in ${ADDRESS_HOST}`;
  }
  return `Your address will be ${slug}.${ADDRESS_HOST}`;
}

type StepProps = {
  session: Session;
};

type BackButtonProps = StepProps & {
  step: Step;
};

export function BackButton({ session, step }: BackButtonProps) {
  return (
    <Button
      type='button'
      variant='outline'
      size='lg'
      onClick={() => session.goTo(step)}
    >
      <ArrowLeftIcon />
      Back
    </Button>
  );
}

type WayButtonProps = {
  icon: React.ReactNode;
  title: string;
  line: string;
  onClick: () => void;
};

function WayButton({ icon, title, line, onClick }: WayButtonProps) {
  return (
    <button type='button' className={WAY} onClick={onClick}>
      <span
        aria-hidden='true'
        className='keycap-3d text-primary-ink flex size-10 shrink-0 items-center justify-center rounded-lg'
      >
        {icon}
      </span>
      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <span className='text-sm font-medium'>{title}</span>
        <span className='text-muted-foreground text-[13px]'>{line}</span>
      </span>
      <ChevronRightIcon className='text-muted-foreground size-4' />
    </button>
  );
}

export function ChoiceStep({ session }: StepProps) {
  return (
    <>
      <StepTitle title='Where will you work?' takesFocus={session.hasMoved}>
        Start an organisation, or join one that already exists.
      </StepTitle>
      <div className='flex flex-col gap-3'>
        <WayButton
          icon={<PlusIcon className='size-4.5' />}
          title='Create an organisation'
          line='You name it, invite people and pick a plan.'
          onClick={() => session.start('create')}
        />
        <WayButton
          icon={<UsersIcon className='size-4.5' />}
          title='Join with an invitation'
          line='Someone sent you a code.'
          onClick={() => session.start('join')}
        />
      </div>
    </>
  );
}

export function DetailsStep({ session }: StepProps) {
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    session.saveDetails();
  }

  return (
    <>
      <StepTitle title='Name your organisation' takesFocus>
        Members see the name and the colour.
      </StepTitle>
      <form noValidate onSubmit={submit} className='flex flex-col gap-5'>
        <div className='flex flex-col gap-1.5'>
          <TextField
            label='Organisation name'
            autoComplete='organization'
            placeholder='Quarry Lane Repairs'
            field={session.name}
          />
          <p className='text-muted-foreground text-xs break-all'>
            {addressLineOf(session.name.value)}
          </p>
        </div>
        <ChoiceChips
          label='How many people?'
          options={SIZES}
          value={session.size}
          onValueChange={session.setSize}
        />
        <ColorChoice
          label='Colour'
          value={session.color}
          onValueChange={session.setColor}
        />
        <div className='flex gap-2'>
          <BackButton session={session} step='choice' />
          <SubmitButton
            label='Continue'
            workingLabel='Saving'
            isWorking={false}
            className='min-w-0 flex-1'
          />
        </div>
      </form>
    </>
  );
}

export function CodeStep({ session }: StepProps) {
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    session.checkInvitation();
  }

  return (
    <>
      <StepTitle title='Enter your invitation code' takesFocus>
        It is at the bottom of the email you received.
      </StepTitle>
      <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
        <TextField
          label='Invitation code'
          placeholder='ABC-0000'
          field={session.code}
          readOnly={session.isChecking}
        />
        <PreviewNote text='The code in this preview is' secret={INVITE_CODE} />
        <div className='flex gap-2'>
          <BackButton session={session} step='choice' />
          <SubmitButton
            label='Find the organisation'
            workingLabel='Looking'
            isWorking={session.isChecking}
            className='min-w-0 flex-1'
          />
        </div>
      </form>
    </>
  );
}

export function OrganisationStep({ session }: StepProps) {
  return (
    <>
      <StepTitle title='Is this the right place?' takesFocus>
        {`${ORGANISATION.invitedBy} invited you as a member.`}
      </StepTitle>
      <div className='bg-card hairline-ring ring-border flex items-center gap-4 rounded-xl p-4'>
        <CompanyMark seed={ORGANISATION.name} size='lg' />
        <div className='min-w-0 flex-1'>
          <p className='truncate text-sm font-medium'>{ORGANISATION.name}</p>
          <p className='text-muted-foreground truncate text-xs'>
            {ORGANISATION.line}
          </p>
        </div>
        <div aria-hidden='true' className='flex -space-x-2 max-sm:hidden'>
          {ORGANISATION.members.map((member) => (
            <Avatar
              key={member}
              seed={member}
              className='ring-card size-7 ring-2'
            />
          ))}
        </div>
      </div>
      <div className='flex gap-2'>
        <BackButton session={session} step='code' />
        <Button size='lg' className='min-w-0 flex-1' onClick={session.prepare}>
          {`Join ${ORGANISATION.name}`}
        </Button>
      </div>
    </>
  );
}

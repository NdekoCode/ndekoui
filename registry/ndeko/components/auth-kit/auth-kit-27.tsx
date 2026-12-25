'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  CalendarIcon,
  EyeIcon,
  MailIcon,
  TriangleAlertIcon,
  UserShieldIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { AuthCard, StepSwap } from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { MorphButton, type MorphState } from '@/registry/ndeko/ui/morph-button';

import { ENTER } from './_parts/account-kit';

const JOIN_MS = 1100;

const INVITED_EMAIL = 'ines@quillmoor.example';

const OTHER_EMAIL = 'ines.valcourt@postbox.example';

const TEAM = ['Oskar Vell', 'Priya Sandhill', 'Tomas Reyle', 'Amara Dunfield'];

const FACE =
  'ring-card size-8 ring-2 transition-[opacity,scale] duration-200 ease-(--ease-out-strong) motion-reduce:transition-opacity';

const FACT = 'flex items-start gap-3 px-3 py-2.5';

const FACT_ICON = 'text-muted-foreground mt-px size-4 shrink-0';

const JOIN_LABELS: Record<MorphState, string> = {
  idle: 'Join Quillmoor',
  busy: 'Joining',
  done: 'Joined',
};

type Stage = 'wrong-account' | 'ready' | 'joining' | 'joined' | 'declined';

const STEP_KEY: Record<Stage, string> = {
  'wrong-account': 'invitation',
  ready: 'invitation',
  joining: 'invitation',
  joined: 'joined',
  declined: 'declined',
};

function morphOf(stage: Stage): MorphState {
  if (stage === 'joining') {
    return 'busy';
  }
  return 'idle';
}

function ownFaceOf(hasJoined: boolean) {
  if (hasJoined) {
    return 'scale-100 opacity-100';
  }
  return '-me-6 scale-90 opacity-0';
}

function teamSizeOf(hasJoined: boolean) {
  if (hasJoined) {
    return TEAM.length + 1;
  }
  return TEAM.length;
}

type TeamFacesProps = {
  hasJoined: boolean;
};

function TeamFaces({ hasJoined }: TeamFacesProps) {
  const teamSize = teamSizeOf(hasJoined);

  return (
    <div className='flex flex-col items-center gap-3'>
      <CompanyMark seed='Quillmoor' className='size-14 rounded-xl' />
      <div className='flex items-center gap-2.5'>
        <div aria-hidden='true' className='flex -space-x-2'>
          {TEAM.map((name) => (
            <Avatar key={name} seed={name} className={FACE} />
          ))}
          <Avatar
            seed='Ines Valcourt'
            className={cn(FACE, ownFaceOf(hasJoined))}
          />
        </div>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {countOf(teamSize, 'person', 'people')}
        </span>
      </div>
    </div>
  );
}

function Facts() {
  return (
    <dl className='bg-foreground/[0.03] flex flex-col rounded-lg py-1 text-[13px]'>
      <div className={FACT}>
        <UserShieldIcon className={FACT_ICON} />
        <dt className='text-muted-foreground w-20 shrink-0'>Your role</dt>
        <dd>Member</dd>
      </div>
      <div className={FACT}>
        <EyeIcon className={FACT_ICON} />
        <dt className='text-muted-foreground w-20 shrink-0'>You will see</dt>
        <dd className='text-pretty'>
          Projects, comments and the names of the team
        </dd>
      </div>
      <div className={FACT}>
        <CalendarIcon className={FACT_ICON} />
        <dt className='text-muted-foreground w-20 shrink-0'>Open until</dt>
        <dd>Friday 16 January</dd>
      </div>
    </dl>
  );
}

function JoinedStep() {
  return (
    <>
      <div role='status' className='flex flex-col gap-1.5 text-center'>
        <h2 className='text-lg font-semibold text-balance'>You are in</h2>
        <p className='text-muted-foreground text-[13px] text-pretty'>
          Oskar has been told. Quillmoor is now in your organisation switcher.
        </p>
      </div>
      <Button
        size='lg'
        className='w-full'
        onClick={() => toast('Quillmoor would open here')}
      >
        Open Quillmoor
      </Button>
    </>
  );
}

type DeclinedStepProps = {
  onBack: () => void;
};

function DeclinedStep({ onBack }: DeclinedStepProps) {
  return (
    <>
      <div role='status' className='flex flex-col gap-1.5 text-center'>
        <h2 className='text-lg font-semibold text-balance'>
          Invitation declined
        </h2>
        <p className='text-muted-foreground text-[13px] text-pretty'>
          Nobody is notified. The link still works until Friday 16 January.
        </p>
      </div>
      <Button variant='outline' size='lg' className='w-full' onClick={onBack}>
        Look at the invitation again
      </Button>
    </>
  );
}

type WrongAccountProps = {
  onSwitch: () => void;
};

function WrongAccount({ onSwitch }: WrongAccountProps) {
  return (
    <div
      role='alert'
      className='bg-warning/10 flex flex-col gap-3 rounded-lg p-3 text-[13px]'
    >
      <p className='text-warning-foreground flex items-start gap-2 text-pretty'>
        <TriangleAlertIcon className='mt-px size-4 shrink-0' />
        <span>
          You are signed in as{' '}
          <span className='font-medium [overflow-wrap:anywhere]'>
            {OTHER_EMAIL}
          </span>
          . This invitation is for your other address.
        </span>
      </p>
      <Button onClick={onSwitch}>
        <MailIcon />
        Switch to the invited account
      </Button>
    </div>
  );
}

export default function AuthKit27() {
  const [stage, setStage] = useState<Stage>('wrong-account');
  const { schedule } = useTimeouts();
  const stepKey = STEP_KEY[stage];
  const isWrongAccount = stage === 'wrong-account';

  function join() {
    setStage('joining');
    schedule(() => setStage('joined'), JOIN_MS);
  }

  return (
    <AuthCard footer='You can leave an organisation whenever you want, from its settings.'>
      <TeamFaces hasJoined={stage === 'joined'} />
      <StepSwap stepKey={stepKey}>
        {stepKey === 'joined' && <JoinedStep />}
        {stepKey === 'declined' && (
          <DeclinedStep onBack={() => setStage('ready')} />
        )}
        {stepKey === 'invitation' && (
          <>
            <div className='flex flex-col gap-1.5 text-center'>
              <h2 className='text-lg font-semibold text-balance'>
                Join Quillmoor
              </h2>
              <p className='text-muted-foreground text-[13px] text-pretty'>
                Oskar Vell invited{' '}
                <span className='text-foreground font-medium [overflow-wrap:anywhere]'>
                  {INVITED_EMAIL}
                </span>
              </p>
            </div>
            <Facts />
            {isWrongAccount && (
              <WrongAccount onSwitch={() => setStage('ready')} />
            )}
            {!isWrongAccount && (
              <div className={cn('flex flex-col gap-2', ENTER)}>
                <MorphButton
                  state={morphOf(stage)}
                  labels={JOIN_LABELS}
                  size='lg'
                  className='w-full'
                  onClick={join}
                />
                <Button
                  variant='ghost'
                  size='lg'
                  disabled={stage === 'joining'}
                  onClick={() => setStage('declined')}
                >
                  Decline
                </Button>
              </div>
            )}
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}

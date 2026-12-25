'use client';

import { useState } from 'react';

import { LeafIcon } from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { StepSwap, SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';
import { Wash } from '@/registry/ndeko/ui/wash';

import { ChoiceChips, ColorChoice, COLORS } from './choices';
import { CREATE_MS, PRODUCT_NAME, TEAM_TYPES } from './data';
import {
  BrandLine,
  StepTitle,
  TextField,
  useDelay,
  useField,
  usePageFocus,
} from './parts';
import { emailProblemOf, requiredProblemOf } from './rules';
import { WorkspaceView } from './workspace-view';

type Step = 'form' | 'done';

const [FIRST_COLOR] = COLORS;

const [FIRST_TEAM] = TEAM_TYPES;

export default function Auth06() {
  const [step, setStep] = useState<Step>('form');
  const [hasMoved, setHasMoved] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [color, setColor] = useState(FIRST_COLOR.value);
  const [team, setTeam] = useState(FIRST_TEAM);
  const workspace = useField();
  const person = useField();
  const email = useField();
  const { focusProblem } = usePageFocus();

  useDelay(isCreating, CREATE_MS, () => {
    setIsCreating(false);
    setHasMoved(true);
    setStep('done');
  });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isCreating) {
      return;
    }
    const workspaceProblem = requiredProblemOf(
      workspace.value,
      'Name your workspace'
    );
    const personProblem = requiredProblemOf(person.value, 'Enter your name');
    const emailProblem = emailProblemOf(email.value);
    const problems = [workspaceProblem, personProblem, emailProblem];
    workspace.setError(workspaceProblem);
    person.setError(personProblem);
    email.setError(emailProblem);
    if (problems.some(Boolean)) {
      focusProblem();
      return;
    }
    setIsCreating(true);
  }

  function startAgain() {
    workspace.change('');
    person.change('');
    email.change('');
    setColor(FIRST_COLOR.value);
    setTeam(FIRST_TEAM);
    setStep('form');
  }

  return (
    <div
      data-auth-page='true'
      className='bg-background text-foreground grid min-h-dvh w-full lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]'
    >
      <main className='flex flex-col gap-10 px-5 py-6 sm:px-10'>
        <BrandLine name={PRODUCT_NAME}>
          <LeafIcon className='size-4' />
        </BrandLine>
        <div className='mx-auto flex w-full max-w-sm flex-1 flex-col justify-center'>
          <AnimatedSize contentClassName='relative'>
            <StepSwap stepKey={step}>
              {step === 'form' && (
                <>
                  <StepTitle title='Name your workspace' takesFocus={hasMoved}>
                    It takes shape beside the form as you type. You can change
                    everything later.
                  </StepTitle>
                  <form
                    noValidate
                    onSubmit={submit}
                    className='flex flex-col gap-4'
                  >
                    <TextField
                      label='Workspace name'
                      autoComplete='organization'
                      placeholder='Tidewater Studio'
                      field={workspace}
                      readOnly={isCreating}
                    />
                    <TextField
                      label='Your name'
                      autoComplete='name'
                      placeholder='Oriane Veldt'
                      field={person}
                      readOnly={isCreating}
                    />
                    <TextField
                      label='Email'
                      type='email'
                      autoComplete='email'
                      placeholder='name@company.com'
                      field={email}
                      readOnly={isCreating}
                    />
                    <ChoiceChips
                      label='What does the team do?'
                      options={TEAM_TYPES}
                      value={team}
                      onValueChange={setTeam}
                    />
                    <ColorChoice
                      label='Workspace colour'
                      value={color}
                      onValueChange={setColor}
                    />
                    <SubmitButton
                      label='Create workspace'
                      workingLabel='Creating workspace'
                      isWorking={isCreating}
                    />
                  </form>
                </>
              )}
              {step === 'done' && (
                <>
                  <StatusOrb tone='success' />
                  <StepTitle
                    title={`${workspace.value.trim()} is ready`}
                    takesFocus
                  >
                    We sent a confirmation link to{' '}
                    <span className='text-foreground font-medium break-all'>
                      {email.value.trim()}
                    </span>
                    . Open it within a day to keep the workspace.
                  </StepTitle>
                  <Button
                    variant='outline'
                    size='lg'
                    onClick={startAgain}
                    className='w-full'
                  >
                    Create another workspace
                  </Button>
                </>
              )}
            </StepSwap>
          </AnimatedSize>
        </div>
      </main>
      <aside
        aria-label='How your workspace will look'
        className='bg-sidebar relative isolate flex flex-col items-center justify-center gap-4 overflow-hidden px-5 py-10 sm:px-10'
      >
        <Wash shape='cover' color={color} />
        <WorkspaceView
          workspace={workspace.value}
          person={person.value}
          color={color}
          team={team}
        />
        <p className='text-muted-foreground text-xs'>
          A live look at your workspace
        </p>
      </aside>
    </div>
  );
}

'use client';

import { Layers2Icon } from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { StepSwap } from '@/registry/ndeko/ui/auth-card';

import { PRODUCT_NAME } from './data';
import { DoneStep, PreparingStep } from './ending-steps';
import { InviteStep } from './invite-step';
import { BrandLine } from './parts';
import { PlanStep } from './plan-step';
import { StageRail } from './rail';
import { useOnboarding } from './session';
import { ChoiceStep, CodeStep, DetailsStep, OrganisationStep } from './steps';

export default function AuthFlow03() {
  const session = useOnboarding();
  const { step } = session;

  return (
    <div
      data-auth-page='true'
      className='bg-background text-foreground grid min-h-dvh w-full content-start lg:grid-cols-[17rem_minmax(0,1fr)] lg:content-stretch'
    >
      <header className='bg-sidebar flex items-center justify-between gap-6 px-4 py-4 lg:flex-col lg:items-start lg:justify-start lg:gap-12 lg:px-6 lg:py-6'>
        <BrandLine name={PRODUCT_NAME}>
          <Layers2Icon className='size-4' />
        </BrandLine>
        <StageRail step={step} way={session.way} />
      </header>
      <main className='flex min-w-0 flex-col items-center px-4 py-10 sm:px-8 lg:justify-center'>
        <div className='w-full max-w-lg'>
          <AnimatedSize contentClassName='relative'>
            <StepSwap stepKey={step}>
              {step === 'choice' && <ChoiceStep session={session} />}
              {step === 'details' && <DetailsStep session={session} />}
              {step === 'invite' && <InviteStep session={session} />}
              {step === 'plan' && <PlanStep session={session} />}
              {step === 'code' && <CodeStep session={session} />}
              {step === 'organisation' && (
                <OrganisationStep session={session} />
              )}
              {step === 'preparing' && <PreparingStep session={session} />}
              {step === 'done' && <DoneStep session={session} />}
            </StepSwap>
          </AnimatedSize>
        </div>
      </main>
    </div>
  );
}

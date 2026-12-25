'use client';

import { ArchiveIcon } from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { StepSwap } from '@/registry/ndeko/ui/auth-card';

import { FlowAside } from './aside';
import { PRODUCT_NAME } from './data';
import { HomeScreen } from './home';
import { BrandLine } from './parts';
import { useAuthSession } from './session';
import {
  ForgotStep,
  NewPasswordStep,
  ResetSentStep,
  SignInStep,
  SignUpStep,
  TwoFactorStep,
  VerifyStep,
} from './steps';

export default function AuthFlow01() {
  const session = useAuthSession();
  const { step } = session;

  if (step === 'home') {
    return <HomeScreen session={session} />;
  }

  return (
    <div
      data-auth-page='true'
      className='bg-background text-foreground grid min-h-dvh w-full p-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'
    >
      <main className='flex flex-col gap-10 px-4 py-4 sm:px-8 sm:py-6'>
        <BrandLine name={PRODUCT_NAME}>
          <ArchiveIcon className='size-4' />
        </BrandLine>
        <div className='flex flex-1 flex-col sm:items-center sm:justify-center'>
          <div className='w-full max-w-sm'>
            <AnimatedSize contentClassName='relative'>
              <StepSwap stepKey={step}>
                {step === 'sign-in' && <SignInStep session={session} />}
                {step === 'sign-up' && <SignUpStep session={session} />}
                {step === 'verify' && <VerifyStep session={session} />}
                {step === 'two-factor' && <TwoFactorStep session={session} />}
                {step === 'forgot' && <ForgotStep session={session} />}
                {step === 'reset-sent' && <ResetSentStep session={session} />}
                {step === 'new-password' && (
                  <NewPasswordStep session={session} />
                )}
              </StepSwap>
            </AnimatedSize>
          </div>
        </div>
      </main>
      <FlowAside step={step} />
    </div>
  );
}

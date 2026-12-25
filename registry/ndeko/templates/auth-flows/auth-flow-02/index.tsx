'use client';

import { HexagonIcon } from '@/registry/ndeko/lib/icons';
import { AuthCard, StepSwap, SwapLabel } from '@/registry/ndeko/ui/auth-card';

import { FOOTERS, PRODUCT_NAME } from './data';
import { DevicePrompt } from './device-prompt';
import { HomeStep } from './home';
import { BrandLine } from './parts';
import { useAuthSession } from './session';
import {
  AddPasskeyStep,
  ForgotStep,
  NewPasswordStep,
  ResetSentStep,
  SignInStep,
  SignUpStep,
  StartStep,
  TwoFactorStep,
  VerifyStep,
} from './steps';

export default function AuthFlow02() {
  const session = useAuthSession();
  const { step } = session;

  return (
    <div
      data-auth-page='true'
      className='bg-sidebar text-foreground flex min-h-dvh w-full flex-col items-center gap-8 px-4 py-8'
    >
      <BrandLine name={PRODUCT_NAME}>
        <HexagonIcon className='size-4' />
      </BrandLine>
      <main className='flex w-full flex-1 flex-col items-center justify-center'>
        <AuthCard footer={<SwapLabel text={FOOTERS[step]} />}>
          <StepSwap stepKey={step}>
            {step === 'start' && <StartStep session={session} />}
            {step === 'sign-in' && <SignInStep session={session} />}
            {step === 'sign-up' && <SignUpStep session={session} />}
            {step === 'verify' && <VerifyStep session={session} />}
            {step === 'two-factor' && <TwoFactorStep session={session} />}
            {step === 'forgot' && <ForgotStep session={session} />}
            {step === 'reset-sent' && <ResetSentStep session={session} />}
            {step === 'new-password' && <NewPasswordStep session={session} />}
            {step === 'add-passkey' && <AddPasskeyStep session={session} />}
            {step === 'home' && <HomeStep session={session} />}
          </StepSwap>
        </AuthCard>
      </main>
      <DevicePrompt session={session} />
    </div>
  );
}

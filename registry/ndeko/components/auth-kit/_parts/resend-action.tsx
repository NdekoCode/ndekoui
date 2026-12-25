'use client';

import { clockOf, useCountdown } from '@/registry/ndeko/ui/auth-card';

import { StepAction } from './step-action';

const WAIT_SECONDS = 30;

function resendLabelOf(label: string, seconds: number) {
  if (seconds === 0) {
    return label;
  }
  return `${label} in ${clockOf(seconds)}`;
}

type ResendActionProps = {
  label: string;
  onResend: () => void;
};

export function ResendAction({ label, onResend }: ResendActionProps) {
  const [seconds, setSeconds] = useCountdown(WAIT_SECONDS);

  function resend() {
    setSeconds(WAIT_SECONDS);
    onResend();
  }

  return (
    <StepAction disabled={seconds > 0} onAction={resend}>
      <span className='tabular-nums'>{resendLabelOf(label, seconds)}</span>
    </StepAction>
  );
}

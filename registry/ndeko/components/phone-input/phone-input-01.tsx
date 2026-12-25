'use client';

import { useEffect, useState } from 'react';

import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Button } from '@/registry/ndeko/ui/button';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';
import { OTPField, OTPFieldInput } from '@/registry/ndeko/ui/otp-field';
import {
  internationalOf,
  isPhoneComplete,
  isPhoneEmpty,
  PhoneInput,
  type PhoneNumber,
} from '@/registry/ndeko/ui/phone-input';

type Step = 'number' | 'sending' | 'code' | 'done';

const CARD =
  'bg-card hairline-ring ring-border w-full min-w-0 max-w-sm rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const POSITIONS = [1, 2, 3, 4, 5, 6];

const EXPECTED = '246810';

const SEND_MS = 900;

const TICK_MS = 1000;

const WAIT_SECONDS = 20;

function sendLabelOf(isSending: boolean) {
  if (isSending) {
    return 'Sending the code';
  }
  return 'Text me a code';
}

function resendLabelOf(left: number) {
  if (left === 0) {
    return 'Send a new code';
  }
  if (left === 1) {
    return 'New code in 1 second';
  }
  return `New code in ${left} seconds`;
}

function numberErrorOf(phone: PhoneNumber, wasLeft: boolean) {
  const isShort = !isPhoneEmpty(phone) && !isPhoneComplete(phone);
  if (wasLeft && isShort) {
    return 'This number looks too short.';
  }
  return undefined;
}

export default function PhoneInput01() {
  const [phone, setPhone] = useState<PhoneNumber>({ iso: 'GB', digits: '' });
  const [wasLeft, setWasLeft] = useState(false);
  const [step, setStep] = useState<Step>('number');
  const [code, setCode] = useState('');
  const [isWrong, setIsWrong] = useState(false);
  const [left, setLeft] = useState(0);
  const isSending = step === 'sending';
  const isOnNumber = step === 'number' || isSending;
  const shownNumber = internationalOf(phone);

  useEffect(() => {
    if (!isSending) {
      return;
    }
    const timer = setTimeout(() => {
      setLeft(WAIT_SECONDS);
      setStep('code');
    }, SEND_MS);
    return () => clearTimeout(timer);
  }, [isSending]);

  useEffect(() => {
    if (left === 0) {
      return;
    }
    const timer = setTimeout(() => setLeft(left - 1), TICK_MS);
    return () => clearTimeout(timer);
  }, [left]);

  const send = (event: React.FormEvent) => {
    event.preventDefault();
    setWasLeft(true);
    if (isPhoneComplete(phone)) {
      setStep('sending');
    }
  };

  const changePhone = (next: PhoneNumber) => {
    setWasLeft(false);
    setPhone(next);
  };

  const changeCode = (next: string) => {
    setIsWrong(false);
    setCode(next);
  };

  const check = (entered: string) => {
    if (entered === EXPECTED) {
      setStep('done');
      return;
    }
    setIsWrong(true);
  };

  const resend = () => {
    setCode('');
    setLeft(WAIT_SECONDS);
  };

  const restart = () => {
    setCode('');
    setIsWrong(false);
    setStep('number');
  };

  return (
    <section aria-label='Confirm your number' className={CARD}>
      <AnimatedSize>
        {isOnNumber && (
          <form className='flex flex-col gap-4' noValidate onSubmit={send}>
            <div>
              <h3 className='text-sm font-medium'>Add your phone number</h3>
              <p className='text-muted-foreground mt-1 text-[13px] text-pretty'>
                The courier calls it only when nobody opens the door.
              </p>
            </div>
            <PhoneInput
              label='Phone number'
              value={phone}
              error={numberErrorOf(phone, wasLeft)}
              disabled={isSending}
              onValueChange={changePhone}
              onBlur={() => setWasLeft(true)}
            />
            <Button
              type='submit'
              size='lg'
              disabled={isSending || isPhoneEmpty(phone)}
            >
              {sendLabelOf(isSending)}
            </Button>
          </form>
        )}
        {step === 'code' && (
          <div className='flex flex-col gap-4'>
            <div>
              <h3 className='text-sm font-medium'>Enter the code</h3>
              <p className='text-muted-foreground mt-1 text-[13px] text-pretty tabular-nums'>
                {`Sent to ${shownNumber}. In this demo the code is ${EXPECTED}.`}
              </p>
            </div>
            <OTPField
              length={POSITIONS.length}
              aria-label='Code'
              value={code}
              onValueChange={changeCode}
              onValueComplete={check}
            >
              {POSITIONS.map((position) => (
                <OTPFieldInput
                  key={position}
                  aria-label={`Digit ${position}`}
                />
              ))}
            </OTPField>
            <p
              role='alert'
              className='text-destructive-ink text-xs empty:hidden'
            >
              {isWrong && 'This is not the code we sent.'}
            </p>
            <div className='flex flex-wrap gap-2'>
              <Button variant='outline' disabled={left > 0} onClick={resend}>
                {resendLabelOf(left)}
              </Button>
              <Button variant='ghost' onClick={restart}>
                Change the number
              </Button>
            </div>
          </div>
        )}
        {step === 'done' && (
          <div className='flex flex-col items-center gap-3 text-center'>
            <DrawnCheck tone='success' className='size-9' />
            <h3 className='text-sm font-medium tabular-nums'>
              {`${shownNumber} is confirmed`}
            </h3>
            <Button variant='outline' onClick={restart}>
              Use another number
            </Button>
          </div>
        )}
      </AnimatedSize>
    </section>
  );
}

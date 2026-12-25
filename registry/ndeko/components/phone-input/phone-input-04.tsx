'use client';

import { useEffect, useState } from 'react';

import { PhoneIcon, PhoneOffIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Button } from '@/registry/ndeko/ui/button';
import {
  internationalOf,
  isPhoneComplete,
  PhoneInput,
  type PhoneNumber,
} from '@/registry/ndeko/ui/phone-input';

const CARD =
  'bg-card hairline-ring ring-border w-full min-w-0 max-w-sm rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const STAGE =
  'relative flex h-8 items-center gap-3 text-[13px] transition-opacity duration-200';

const DOT =
  'size-2 rounded-full transition-[background-color,scale] duration-200';

const STAGE_MS = 1500;

const STAGES = [
  'Your phone rings first',
  'Then the workshop rings',
  'You are both on the line',
];

const LAST_STAGE = STAGES.length - 1;

function stageToneOf(index: number, reached: number) {
  if (index <= reached) {
    return 'opacity-100';
  }
  return 'opacity-45';
}

function dotToneOf(index: number, reached: number) {
  if (index < reached) {
    return 'bg-success';
  }
  if (index === reached) {
    return 'bg-primary scale-125';
  }
  return 'bg-foreground/20';
}

function titleOf(stage: number | null) {
  if (stage === null) {
    return 'Talk to the workshop now';
  }
  if (stage < LAST_STAGE) {
    return 'Placing the call';
  }
  return 'Connected to the workshop';
}

export default function PhoneInput04() {
  const [phone, setPhone] = useState<PhoneNumber>({ iso: 'DE', digits: '' });
  const [stage, setStage] = useState<number | null>(null);
  const isCalling = stage !== null;
  const isComplete = isPhoneComplete(phone);

  useEffect(() => {
    if (stage === null || stage === LAST_STAGE) {
      return;
    }
    const timer = setTimeout(() => setStage(stage + 1), STAGE_MS);
    return () => clearTimeout(timer);
  }, [stage]);

  const call = (event: React.FormEvent) => {
    event.preventDefault();
    if (isComplete) {
      setStage(0);
    }
  };

  return (
    <section aria-label='Call the workshop' className={CARD}>
      <h3 aria-live='polite' className='text-sm font-medium'>
        {titleOf(stage)}
      </h3>
      <AnimatedSize>
        {isCalling && (
          <div className='flex flex-col gap-3 pt-3 transition-opacity duration-200 starting:opacity-0'>
            <ol>
              {STAGES.map((text, index) => (
                <li key={text} className={cn(STAGE, stageToneOf(index, stage))}>
                  <span
                    aria-hidden='true'
                    className={cn(DOT, dotToneOf(index, stage))}
                  />
                  {text}
                </li>
              ))}
            </ol>
            <p className='text-muted-foreground text-xs tabular-nums'>
              {`Calling ${internationalOf(phone)}`}
            </p>
            <Button variant='destructive' onClick={() => setStage(null)}>
              <PhoneOffIcon />
              Hang up
            </Button>
          </div>
        )}
        {!isCalling && (
          <form
            className='flex flex-col gap-4 pt-1 transition-opacity duration-200 starting:opacity-0'
            onSubmit={call}
          >
            <p className='text-muted-foreground text-xs'>
              We call you, so the call is free for you.
            </p>
            <PhoneInput
              label='Your number'
              value={phone}
              onValueChange={setPhone}
            />
            <Button type='submit' disabled={!isComplete}>
              <PhoneIcon />
              Call me now
            </Button>
          </form>
        )}
      </AnimatedSize>
    </section>
  );
}

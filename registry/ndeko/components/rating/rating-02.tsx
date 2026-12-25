'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Rating } from '@/registry/ndeko/ui/rating';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-sm flex-col items-center rounded-xl p-5 text-center shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const REASON =
  'hairline-ring ring-border hover:bg-foreground/5 focus-visible:ring-ring/25 h-8 cursor-pointer rounded-full px-3 text-[13px] transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const REASON_ON = 'bg-primary/10 text-primary-ink ring-primary/40';

const LOW_REASONS = ['Late', 'Cold food', 'Wrong door', 'Item missing'];

const HIGH_REASONS = ['On time', 'Careful', 'Friendly', 'Followed the note'];

const LOW_LIMIT = 3;

function questionOf(score: number) {
  if (score === 0) {
    return 'How was the delivery?';
  }
  if (score <= LOW_LIMIT) {
    return 'What should have gone better?';
  }
  return 'What did Kofi do well?';
}

function reasonsOf(score: number) {
  if (score <= LOW_LIMIT) {
    return LOW_REASONS;
  }
  return HIGH_REASONS;
}

function toggled(picked: string[], reason: string) {
  if (picked.includes(reason)) {
    return picked.filter((listed) => listed !== reason);
  }
  return [...picked, reason];
}

function messageOf(isSent: boolean, score: number) {
  if (!isSent) {
    return '';
  }
  if (score <= LOW_LIMIT) {
    return 'Sorry about that. The kitchen sees this today.';
  }
  return 'Thank you. Kofi will see it after the shift.';
}

export default function Rating02() {
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [isSent, setIsSent] = useState(false);
  const asksReasons = score > 0 && !isSent;
  const message = messageOf(isSent, score);

  function rate(next: number) {
    const wasLow = score <= LOW_LIMIT;
    const isLow = next <= LOW_LIMIT;
    if (wasLow !== isLow) {
      setPicked([]);
    }
    setScore(next);
  }

  return (
    <section aria-label='Rate the delivery' className={CARD}>
      <Avatar seed='Kofi Barend' className='size-14' />
      <p className='text-muted-foreground mt-2 text-xs'>
        Kofi Barend, order 2291
      </p>
      <h3 className='mt-3 mb-3 text-sm font-medium text-balance'>
        {questionOf(score)}
      </h3>
      <Rating
        label='Delivery'
        size='lg'
        value={score}
        disabled={isSent}
        onValueChange={rate}
      />
      <AnimatedSize className='w-full'>
        {isSent && (
          <div className='flex flex-col items-center gap-3 pt-4 transition-opacity duration-200 starting:opacity-0'>
            <p className='text-[13px] text-pretty'>{message}</p>
            <Button onClick={() => setIsSent(false)}>Change my answer</Button>
          </div>
        )}
        {asksReasons && (
          <div className='flex flex-col items-center gap-4 pt-4 transition-opacity duration-200 starting:opacity-0'>
            <div
              role='group'
              aria-label='Reasons'
              className='flex flex-wrap justify-center gap-2'
            >
              {reasonsOf(score).map((reason) => {
                const isOn = picked.includes(reason);
                return (
                  <button
                    key={reason}
                    type='button'
                    aria-pressed={isOn}
                    className={cn(REASON, isOn && REASON_ON)}
                    onClick={() => setPicked(toggled(picked, reason))}
                  >
                    {reason}
                  </button>
                );
              })}
            </div>
            <Button onClick={() => setIsSent(true)}>Send my rating</Button>
          </div>
        )}
      </AnimatedSize>
      <LiveRegion message={message} />
    </section>
  );
}

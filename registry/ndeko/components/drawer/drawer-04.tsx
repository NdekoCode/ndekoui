'use client';

import { useEffect, useState } from 'react';

import {
  ArrowLeftIcon,
  ChevronRightIcon,
  TruckIcon,
} from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/registry/ndeko/ui/drawer';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';
import { Textarea } from '@/registry/ndeko/ui/textarea';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-sm flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const CHOICE =
  'bg-foreground/[0.03] hover:bg-foreground/[0.06] focus-visible:ring-ring/25 flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const SEND_MS = 1100;

const SHORTEST = 12;

const REASONS = [
  {
    title: 'It never arrived',
    hint: 'The tracking says delivered',
    question: 'Where should it have been left?',
  },
  {
    title: 'Something is broken',
    hint: 'Damaged on the way',
    question: 'What is damaged, and how was it packed?',
  },
  {
    title: 'An item is missing',
    hint: 'The box was not complete',
    question: 'Which item is not in the box?',
  },
  {
    title: 'It is the wrong item',
    hint: 'Another colour, size or product',
    question: 'What did you receive instead?',
  },
];

type Reason = (typeof REASONS)[number];

type Step = 'reason' | 'details' | 'sending' | 'sent';

function missingTextOf(left: number) {
  if (left <= 0) {
    return 'Enough to look into it.';
  }
  if (left === 1) {
    return '1 more character.';
  }
  return `${left} more characters.`;
}

function ReportState({ isReported }: { isReported: boolean }) {
  if (isReported) {
    return <Badge variant='warning'>Being looked into</Badge>;
  }
  return <Badge variant='success'>Delivered</Badge>;
}

function ReasonStep({ onPick }: { onPick: (reason: Reason) => void }) {
  return (
    <>
      <DrawerHeader>
        <DrawerTitle>What went wrong?</DrawerTitle>
        <DrawerDescription>
          Pick the closest answer, the next step asks for the details.
        </DrawerDescription>
      </DrawerHeader>
      <DrawerBody className='flex flex-col gap-2 pb-6'>
        {REASONS.map((reason) => (
          <button
            key={reason.title}
            type='button'
            className={CHOICE}
            onClick={() => onPick(reason)}
          >
            <span className='min-w-0 flex-1'>
              <span className='block text-[13px] font-medium'>
                {reason.title}
              </span>
              <span className='text-muted-foreground block text-xs'>
                {reason.hint}
              </span>
            </span>
            <ChevronRightIcon className='text-muted-foreground size-4 shrink-0' />
          </button>
        ))}
      </DrawerBody>
    </>
  );
}

type DetailsStepProps = {
  reason: Reason;
  text: string;
  isSending: boolean;
  onType: (text: string) => void;
  onLeave: () => void;
  onSend: () => void;
};

function DetailsStep({
  reason,
  text,
  isSending,
  onType,
  onLeave,
  onSend,
}: DetailsStepProps) {
  const left = SHORTEST - text.trim().length;

  return (
    <>
      <DrawerHeader>
        <Button
          variant='ghost'
          size='sm'
          className='-ms-2 w-fit'
          disabled={isSending}
          onClick={onLeave}
        >
          <ArrowLeftIcon />
          Another reason
        </Button>
        <DrawerTitle>{reason.title}</DrawerTitle>
        <DrawerDescription>{reason.question}</DrawerDescription>
      </DrawerHeader>
      <DrawerBody className='flex flex-col gap-2'>
        <Textarea
          className='min-h-24'
          aria-label={reason.question}
          disabled={isSending}
          value={text}
          onChange={(event) => onType(event.target.value)}
        />
        <p className='text-muted-foreground text-xs tabular-nums'>
          {missingTextOf(left)}
        </p>
      </DrawerBody>
      <DrawerFooter>
        <Button size='lg' disabled={isSending || left > 0} onClick={onSend}>
          {isSending ? 'Sending' : 'Send the report'}
        </Button>
      </DrawerFooter>
    </>
  );
}

export default function Drawer04() {
  const [step, setStep] = useState<Step>('reason');
  const [reason, setReason] = useState(REASONS[0]);
  const [text, setText] = useState('');
  const [isReported, setIsReported] = useState(false);
  const isSending = step === 'sending';
  const isWriting = step === 'details' || isSending;

  useEffect(() => {
    if (!isSending) {
      return;
    }
    const timer = setTimeout(() => {
      setIsReported(true);
      setStep('sent');
    }, SEND_MS);
    return () => clearTimeout(timer);
  }, [isSending]);

  function restart() {
    setStep('reason');
    setText('');
  }

  function changeOpen(isOpen: boolean) {
    if (isOpen && step === 'sent') {
      restart();
    }
  }

  function pick(next: Reason) {
    setReason(next);
    setStep('details');
  }

  function withdraw() {
    setIsReported(false);
    restart();
  }

  return (
    <div className={CARD}>
      <div className='flex items-start gap-3'>
        <span className='bg-foreground/[0.06] text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-lg'>
          <TruckIcon className='size-5' />
        </span>
        <div className='min-w-0 flex-1'>
          <p className='truncate text-sm font-medium'>
            Desk lamp and two bulbs
          </p>
          <p className='text-muted-foreground text-xs'>
            Parcel PX 4471, Monday 11:20
          </p>
        </div>
        <ReportState isReported={isReported} />
      </div>
      <Drawer onOpenChange={changeOpen}>
        <DrawerTrigger render={<Button variant='outline' />}>
          Report a problem
        </DrawerTrigger>
        <DrawerContent className='max-w-md'>
          <AnimatedSize>
            {step === 'reason' && <ReasonStep onPick={pick} />}
            {isWriting && (
              <DetailsStep
                reason={reason}
                text={text}
                isSending={isSending}
                onType={setText}
                onLeave={() => setStep('reason')}
                onSend={() => setStep('sending')}
              />
            )}
            {step === 'sent' && (
              <div className='flex flex-col items-center gap-3 px-5 pt-4 pb-6 text-center'>
                <DrawnCheck tone='success' className='size-10' />
                <DrawerTitle>The report is in</DrawerTitle>
                <DrawerDescription>
                  The shop answers within two working days, by email.
                </DrawerDescription>
                <DrawerClose render={<Button variant='outline' />}>
                  Back to the parcel
                </DrawerClose>
              </div>
            )}
          </AnimatedSize>
        </DrawerContent>
      </Drawer>
      {isReported && (
        <Button variant='ghost' onClick={withdraw}>
          Withdraw the report
        </Button>
      )}
    </div>
  );
}

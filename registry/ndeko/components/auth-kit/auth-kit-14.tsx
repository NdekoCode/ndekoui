'use client';

import { useId, useState } from 'react';
import { toast } from 'sonner';

import {
  CopyIcon,
  DownloadIcon,
  LifeBuoyIcon,
  PrinterIcon,
  RefreshCwIcon,
} from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Label } from '@/registry/ndeko/ui/label';

import { downloadSheet, printSheet } from './_parts/code-sheet';
import { DoneStep } from './_parts/done-step';
import { StepAction } from './_parts/step-action';

const FILE_NAME = 'halden-backup-codes.txt';

const SHEET_TITLE = 'Halden backup codes. Each one works once.';

const CODE_SETS = [
  [
    '4k7m-x2pd',
    '9tqr-h5wn',
    'c3vb-8jfz',
    'm6ya-2rkt',
    'w8dn-q4hc',
    '7pzx-v9me',
    'f2jt-6kbs',
    'h5gw-n3yr',
    'r9cq-7xtd',
    'b4sm-z8vp',
  ],
  [
    't6wn-3qkz',
    'x9fd-m7rb',
    '2hvc-p4sy',
    'j8kt-w5gn',
    'q3zm-c6xd',
    '5byr-9thf',
    'n7pw-k2vj',
    'g4sx-r8mq',
    'd9ct-b3wz',
    'v2hf-y6np',
  ],
];

type Step = 'codes' | 'replacing' | 'done';

function sheetOf(codes: string[]) {
  const lines = codes.join('\n');
  return `${SHEET_TITLE}\n\n${lines}\n`;
}

async function copySheet(sheet: string) {
  try {
    await navigator.clipboard.writeText(sheet);
  } catch {
    toast.error('Your browser refused the copy');
    return;
  }
  toast.success('Codes copied');
}

export default function AuthKit14() {
  const checkboxId = useId();
  const [step, setStep] = useState<Step>('codes');
  const [set, setSet] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const codes = CODE_SETS[set];
  const sheet = sheetOf(codes);

  function openCodes() {
    setStep('codes');
  }

  function replace() {
    const next = (set + 1) % CODE_SETS.length;
    setSet(next);
    setIsSaved(false);
    setStep('codes');
    toast.success('Ten new codes, the old ones no longer work');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'codes' && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <LifeBuoyIcon />
                </AuthMark>
              }
              title='Save your backup codes'
            >
              One of these signs you in when your phone is lost. Each code works
              once.
            </AuthHead>
            <ol
              aria-label='Backup codes'
              className='bg-foreground/[0.03] grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg px-4 py-4 text-center font-mono text-[13px]'
            >
              {codes.map((code) => (
                <li key={code}>{code}</li>
              ))}
            </ol>
            <div className='grid grid-cols-3 gap-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() => copySheet(sheet)}
              >
                <CopyIcon />
                Copy
              </Button>
              <Button
                type='button'
                variant='outline'
                className='px-2'
                onClick={() => downloadSheet(FILE_NAME, sheet)}
              >
                <DownloadIcon />
                Download
              </Button>
              <Button
                type='button'
                variant='outline'
                onClick={() => printSheet(sheet)}
              >
                <PrinterIcon />
                Print
              </Button>
            </div>
            <div className='flex items-start gap-2.5'>
              <Checkbox
                id={checkboxId}
                checked={isSaved}
                onCheckedChange={(next) => setIsSaved(next)}
                className='mt-0.5'
              />
              <Label
                htmlFor={checkboxId}
                className='text-[13px] font-normal text-pretty'
              >
                I keep these codes somewhere other than this device
              </Label>
            </div>
            <div className='flex flex-col gap-2'>
              <Button
                type='button'
                size='lg'
                className='w-full'
                disabled={!isSaved}
                onClick={() => setStep('done')}
              >
                Finish
              </Button>
              <StepAction isQuiet onAction={() => setStep('replacing')}>
                <RefreshCwIcon />
                Replace these codes
              </StepAction>
            </div>
          </>
        )}
        {step === 'replacing' && (
          <>
            <AuthHead title='Replace all ten codes'>
              The codes you saved or printed stop working right away.
            </AuthHead>
            <div className='flex flex-col gap-2'>
              <Button
                type='button'
                variant='destructive'
                size='lg'
                className='w-full rounded-md'
                onClick={replace}
              >
                Replace codes
              </Button>
              <StepAction isQuiet onAction={openCodes}>
                Keep the current ones
              </StepAction>
            </div>
          </>
        )}
        {step === 'done' && (
          <DoneStep
            title='Backup codes saved'
            action='See the codes again'
            onAction={openCodes}
          >
            We tell you when only two are left.
          </DoneStep>
        )}
      </StepSwap>
    </AuthCard>
  );
}

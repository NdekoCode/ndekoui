'use client';

import { useRef, useState } from 'react';

import { DownloadIcon, PrinterIcon } from '@/registry/ndeko/lib/icons';
import { StepSwap, SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';
import { QrCode } from '@/registry/ndeko/ui/qr-code';

import { CodeField, codeProblemOf } from './code-field';
import { downloadSheet, printSheet } from './code-sheet';
import {
  CHECK_MS,
  PREVIEW_CODE,
  RECOVERY_CODES,
  SETUP_KEY,
  SETUP_LINK,
  SHEET_NAME,
  STAGE_TEXTS,
  type Stage,
} from './data';
import { PreviewNote, useDelay, useField } from './parts';

const SHEET = RECOVERY_CODES.join('\n');

type ScanStageProps = {
  firstSlotRef: React.Ref<HTMLInputElement>;
  onConfirmed: () => void;
};

function ScanStage({ firstSlotRef, onConfirmed }: ScanStageProps) {
  const [isChecking, setIsChecking] = useState(false);
  const code = useField();

  useDelay(isChecking, CHECK_MS, () => {
    setIsChecking(false);
    const problem = codeProblemOf(code.value, PREVIEW_CODE);
    code.setError(problem);
    if (!problem) {
      onConfirmed();
    }
  });

  function check() {
    setIsChecking(true);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    check();
  }

  return (
    <>
      <div className='flex flex-col items-center gap-4 sm:flex-row sm:items-start'>
        <QrCode value={SETUP_LINK} label={`Setup code for ${SETUP_KEY}`} />
        <div className='flex w-full min-w-0 flex-col gap-2'>
          <p className='text-[13px] font-medium'>No camera?</p>
          <p className='text-muted-foreground text-xs text-pretty'>
            Type this key into the app instead. Spaces do not matter.
          </p>
          <div className='bg-foreground/[0.04] flex items-center justify-between gap-2 rounded-lg py-1.5 pr-2 pl-3'>
            <span className='text-[13px] font-medium break-words'>
              {SETUP_KEY}
            </span>
            <CopyButton text={SETUP_KEY} label='Copy the setup key' />
          </div>
        </div>
      </div>
      <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
        <CodeField
          label='Code from the app'
          field={code}
          readOnly={isChecking}
          firstSlotRef={firstSlotRef}
          onComplete={check}
        />
        <PreviewNote
          text='In this preview the app shows'
          secret={PREVIEW_CODE}
        />
        <SubmitButton
          label='Turn on two-step sign-in'
          workingLabel='Checking the code'
          isWorking={isChecking}
        />
      </form>
    </>
  );
}

type CodesStageProps = {
  onDone: () => void;
};

function CodesStage({ onDone }: CodesStageProps) {
  const [isSaved, setIsSaved] = useState(false);

  return (
    <>
      <ul
        aria-label='Recovery codes'
        className='bg-foreground/[0.04] grid grid-cols-2 gap-x-6 gap-y-2 rounded-lg p-4 text-[13px] font-medium tabular-nums'
      >
        {RECOVERY_CODES.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className='flex flex-wrap items-center gap-2'>
        <Button
          variant='outline'
          onClick={() => downloadSheet(SHEET_NAME, SHEET)}
        >
          <DownloadIcon />
          Download
        </Button>
        <Button variant='outline' onClick={() => printSheet(SHEET)}>
          <PrinterIcon />
          Print
        </Button>
        <CopyButton text={SHEET} label='Copy all codes' />
      </div>
      <label className='flex w-fit cursor-pointer items-center gap-2 text-[13px]'>
        <Checkbox checked={isSaved} onCheckedChange={setIsSaved} />I keep these
        codes somewhere safe
      </label>
      <Button size='lg' disabled={!isSaved} onClick={onDone} className='w-full'>
        Finish
      </Button>
    </>
  );
}

type SetupDialogProps = {
  isOpen: boolean;
  stage: Stage;
  onOpenChange: (isOpen: boolean) => void;
  onConfirmed: () => void;
};

export function SetupDialog({
  isOpen,
  stage,
  onOpenChange,
  onConfirmed,
}: SetupDialogProps) {
  const firstSlotRef = useRef<HTMLInputElement>(null);
  const text = STAGE_TEXTS[stage];

  function firstFocus() {
    return firstSlotRef.current ?? true;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent initialFocus={firstFocus} className='max-w-md'>
        <DialogHeader>
          <DialogTitle>{text.title}</DialogTitle>
          <DialogDescription>{text.line}</DialogDescription>
        </DialogHeader>
        <div className='relative'>
          <StepSwap stepKey={stage}>
            {stage === 'scan' && (
              <ScanStage
                firstSlotRef={firstSlotRef}
                onConfirmed={onConfirmed}
              />
            )}
            {stage === 'codes' && (
              <CodesStage onDone={() => onOpenChange(false)} />
            )}
          </StepSwap>
        </div>
      </DialogContent>
    </Dialog>
  );
}

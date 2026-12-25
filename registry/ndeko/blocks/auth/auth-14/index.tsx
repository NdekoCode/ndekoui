'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import {
  FireIcon,
  KeyIcon,
  LockIcon,
  MailIcon,
  ShieldCheckIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/registry/ndeko/ui/alert-dialog';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold, Swap } from '@/registry/ndeko/ui/chat-motion';
import { Switch } from '@/registry/ndeko/ui/switch';

import {
  PERSON,
  PERSON_EMAIL,
  PRODUCT_NAME,
  RECOVERY_CODES,
  type Stage,
} from './data';
import { BrandLine } from './parts';
import { SetupDialog } from './setup-dialog';

function stateLineOf(isOn: boolean) {
  if (isOn) {
    return 'We ask for a code from your app each time you sign in somewhere new.';
  }
  return 'Only your password protects this account. Add a code from your phone.';
}

type StateBadgeProps = {
  isOn: boolean;
};

function StateBadge({ isOn }: StateBadgeProps) {
  return (
    <Swap swapKey={String(isOn)}>
      {isOn && <Badge variant='success'>On</Badge>}
      {!isOn && <Badge variant='secondary'>Off</Badge>}
    </Swap>
  );
}

type SecurityRowProps = {
  icon: Icon;
  title: string;
  line: string;
  badge?: React.ReactNode;
  children?: React.ReactNode;
};

function SecurityRow({
  icon: RowIcon,
  title,
  line,
  badge,
  children,
}: SecurityRowProps) {
  return (
    <div className='flex flex-wrap items-center gap-x-4 gap-y-3 py-4'>
      <span
        aria-hidden='true'
        className='keycap-3d text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg'
      >
        <RowIcon className='size-4' />
      </span>
      <div className='min-w-0 flex-1 basis-56'>
        <div className='flex items-center gap-2'>
          <p className='text-[13px] font-medium'>{title}</p>
          {badge}
        </div>
        <p className='text-muted-foreground text-xs text-pretty'>{line}</p>
      </div>
      {children}
    </div>
  );
}

export default function Auth14() {
  const [isOn, setIsOn] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [stage, setStage] = useState<Stage>('scan');
  const [isTurningOff, setIsTurningOff] = useState(false);
  const [hasAlerts, setHasAlerts] = useState(true);

  function openAt(next: Stage) {
    setStage(next);
    setIsDialogOpen(true);
  }

  function confirm() {
    setIsOn(true);
    setStage('codes');
  }

  function turnOff() {
    setIsOn(false);
    setIsTurningOff(false);
    toast('Two-step sign-in is off');
  }

  return (
    <div className='bg-sidebar text-foreground flex min-h-dvh w-full flex-col gap-8 px-4 py-6 sm:px-8'>
      <header className='mx-auto flex w-full max-w-2xl items-center justify-between gap-4'>
        <BrandLine name={PRODUCT_NAME}>
          <FireIcon className='size-4' />
        </BrandLine>
        <div className='flex min-w-0 items-center gap-2.5'>
          <div className='min-w-0 text-right max-sm:hidden'>
            <p className='truncate text-[13px] font-medium'>{PERSON}</p>
            <p className='text-muted-foreground truncate text-xs'>
              {PERSON_EMAIL}
            </p>
          </div>
          <Avatar seed={PERSON} />
        </div>
      </header>
      <main className='mx-auto flex w-full max-w-2xl flex-col gap-6'>
        <div className='flex flex-col gap-1.5'>
          <h1 className='text-2xl font-semibold sm:text-3xl'>
            Sign-in and security
          </h1>
          <p className='text-muted-foreground text-[13px]'>
            How you prove it is you.
          </p>
        </div>
        <section className='bg-card hairline-ring ring-border hairline-divide-y divide-border rounded-xl px-5'>
          <SecurityRow
            icon={LockIcon}
            title='Password'
            line='Last changed on 4 March'
          />
          <div>
            <SecurityRow
              icon={ShieldCheckIcon}
              title='Two-step sign-in'
              line={stateLineOf(isOn)}
              badge={<StateBadge isOn={isOn} />}
            >
              {isOn && (
                <Button variant='outline' onClick={() => setIsTurningOff(true)}>
                  Turn off
                </Button>
              )}
              {!isOn && <Button onClick={() => openAt('scan')}>Set up</Button>}
            </SecurityRow>
            <Fold open={isOn}>
              <div className='bg-foreground/[0.035] mb-4 flex flex-wrap items-center gap-3 rounded-lg p-3'>
                <KeyIcon className='text-muted-foreground size-4' />
                <p className='flex-1 text-[13px]'>
                  {`${RECOVERY_CODES.length} recovery codes left`}
                </p>
                <Button variant='outline' onClick={() => openAt('codes')}>
                  Show codes
                </Button>
              </div>
            </Fold>
          </div>
          <SecurityRow
            icon={MailIcon}
            title='Sign-in emails'
            line='We write to you when a new device signs in.'
          >
            <Switch
              aria-label='Sign-in emails'
              checked={hasAlerts}
              onCheckedChange={setHasAlerts}
            />
          </SecurityRow>
        </section>
      </main>
      <SetupDialog
        isOpen={isDialogOpen}
        stage={stage}
        onOpenChange={setIsDialogOpen}
        onConfirmed={confirm}
      />
      <AlertDialog open={isTurningOff} onOpenChange={setIsTurningOff}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Turn off two-step sign-in?</AlertDialogTitle>
            <AlertDialogDescription>
              Your password alone will open this account, and your recovery
              codes stop working.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it on</AlertDialogCancel>
            <AlertDialogAction variant='destructive' onClick={turnOff}>
              Turn off
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

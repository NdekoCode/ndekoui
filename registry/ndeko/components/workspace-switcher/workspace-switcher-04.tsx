'use client';

import { useState } from 'react';

import { ChevronsUpDownIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Input } from '@/registry/ndeko/ui/input';

import { SWITCH_CHEVRON, SWITCH_TRIGGER } from './_parts/workspace';

type Environment = 'Production' | 'Staging' | 'Preview';

type EnvironmentOption = {
  name: Environment;
  hint: string;
};

const ENVIRONMENTS: EnvironmentOption[] = [
  { name: 'Production', hint: 'Real customers, real orders' },
  { name: 'Staging', hint: 'A copy that changes every night' },
  { name: 'Preview', hint: 'Made for the branch price-tags' },
];

const ENVIRONMENT_DOT: Record<Environment, string> = {
  Production: 'bg-destructive',
  Staging: 'bg-warning',
  Preview: 'bg-info',
};

const DOT = 'size-2 shrink-0 rounded-full transition-colors duration-150';

const GUARD_WORD = 'production';

const NOTE =
  'flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs transition-colors duration-200';

function noteLookOf(environment: Environment) {
  if (environment === 'Production') {
    return 'bg-destructive/10 text-destructive-ink';
  }
  return 'bg-foreground/[0.03] text-muted-foreground';
}

function noteOf(environment: Environment) {
  if (environment === 'Production') {
    return 'Every change reaches customers at once.';
  }
  return 'You can try anything here, customers see nothing.';
}

function isGuardWord(text: string) {
  const typed = text.trim().toLowerCase();
  return typed === GUARD_WORD;
}

type GuardDialogProps = {
  isAsking: boolean;
  onAskingChange: (isAsking: boolean) => void;
  onConfirm: () => void;
};

function GuardDialog({
  isAsking,
  onAskingChange,
  onConfirm,
}: GuardDialogProps) {
  const [typed, setTyped] = useState('');
  const isReady = isGuardWord(typed);

  function followOpen(next: boolean) {
    onAskingChange(next);
    setTyped('');
  }

  function confirm() {
    setTyped('');
    onConfirm();
  }

  function followKeys(event: React.KeyboardEvent) {
    const wantsToGo = event.key === 'Enter';
    if (wantsToGo && isReady) {
      confirm();
    }
  }

  return (
    <AlertDialog open={isAsking} onOpenChange={(next) => followOpen(next)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Open production</AlertDialogTitle>
          <AlertDialogDescription>
            What you change there reaches real customers. Type production to go
            on.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Input
          aria-label='Type production'
          placeholder={GUARD_WORD}
          autoComplete='off'
          value={typed}
          onValueChange={setTyped}
          onKeyDown={followKeys}
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Stay here</AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            disabled={!isReady}
            onClick={confirm}
          >
            Open production
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function WorkspaceSwitcher04() {
  const [environment, setEnvironment] = useState<Environment>('Staging');
  const [isAsking, setIsAsking] = useState(false);

  function choose(next: Environment) {
    const isChange = next !== environment;
    const needsGuard = isChange && next === 'Production';
    if (needsGuard) {
      setIsAsking(true);
      return;
    }
    setEnvironment(next);
  }

  function confirm() {
    setEnvironment('Production');
    setIsAsking(false);
  }

  return (
    <div className='flex w-full max-w-72 flex-col gap-2'>
      <DropdownMenu>
        <DropdownMenuTrigger className={SWITCH_TRIGGER}>
          <span className={cn(DOT, ENVIRONMENT_DOT[environment], 'mx-1')} />
          <span className='flex min-w-0 flex-1 flex-col'>
            <span className='truncate text-[13px] font-medium'>
              {environment}
            </span>
            <span className='text-muted-foreground truncate text-xs'>
              Online store
            </span>
          </span>
          <ChevronsUpDownIcon className={SWITCH_CHEVRON} />
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-72'>
          <DropdownMenuLabel>Environment</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={environment}
            onValueChange={(next: Environment) => choose(next)}
          >
            {ENVIRONMENTS.map((option) => (
              <DropdownMenuRadioItem
                key={option.name}
                value={option.name}
                closeOnClick
                className='h-11'
              >
                <span className={cn(DOT, ENVIRONMENT_DOT[option.name])} />
                <span className='flex min-w-0 flex-1 flex-col'>
                  <span className='truncate font-medium'>{option.name}</span>
                  <span className='text-muted-foreground truncate text-xs'>
                    {option.hint}
                  </span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <p role='status' className={cn(NOTE, noteLookOf(environment))}>
        {noteOf(environment)}
      </p>
      <GuardDialog
        isAsking={isAsking}
        onAskingChange={setIsAsking}
        onConfirm={confirm}
      />
    </div>
  );
}

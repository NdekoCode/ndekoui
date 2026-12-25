'use client';

import { useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  BellIcon,
  CheckIcon,
  FileTextIcon,
  FingerprintIcon,
  LoaderCircleIcon,
  MailIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';

import {
  AccountPanel,
  ENTER,
  ICON_TILE,
  ROW,
  RowText,
  glyph,
} from './_parts/account-kit';

const TURN_ON_MS = 900;

const GROUP_LABEL =
  'text-muted-foreground px-4 pt-3 pb-1 text-xs font-medium sm:px-5';

type Power = 'off' | 'starting' | 'on';

type Protection = {
  icon: Icon;
  title: string;
  benefit: string;
  state: string;
  action: string;
  power: Power;
};

const FIRST_PROTECTIONS: Protection[] = [
  {
    icon: SmartphoneIcon,
    title: 'Two-factor sign in',
    benefit: 'A stolen password is not enough to get in',
    state: 'Codes from your authenticator app',
    action: 'Turn on',
    power: 'off',
  },
  {
    icon: FileTextIcon,
    title: 'Recovery codes',
    benefit: 'A way back in if you lose your phone',
    state: '10 codes left, created today',
    action: 'Create',
    power: 'off',
  },
  {
    icon: FingerprintIcon,
    title: 'Passkey',
    benefit: 'Sign in with your finger, nothing to type or leak',
    state: 'Work laptop',
    action: 'Add',
    power: 'on',
  },
  {
    icon: MailIcon,
    title: 'Recovery email',
    benefit: 'Where we write if your main address is lost',
    state: 'ines.valcourt@postbox.example',
    action: 'Add',
    power: 'on',
  },
  {
    icon: BellIcon,
    title: 'Sign in alerts',
    benefit: 'An email when a new device signs in',
    state: 'Sent to your main email',
    action: 'Turn on',
    power: 'off',
  },
];

function summaryOf(missingCount: number) {
  if (missingCount === 0) {
    return 'Every protection is on';
  }
  return countOf(missingCount, 'protection is off', 'protections are off');
}

function actionVariantOf(isFirst: boolean) {
  if (isFirst) {
    return 'default';
  }
  return 'outline';
}

type MissingRowProps = {
  protection: Protection;
  isFirst: boolean;
  onStart: () => void;
};

function MissingRow({ protection, isFirst, onStart }: MissingRowProps) {
  const { icon, title, benefit, action, power } = protection;
  const isStarting = power === 'starting';

  return (
    <li className={cn(ROW, ENTER)}>
      <span className={ICON_TILE}>{glyph(icon, 'size-4')}</span>
      <RowText title={title} line={benefit} />
      <Button
        variant={actionVariantOf(isFirst)}
        size='sm'
        className='rounded-md'
        disabled={isStarting}
        aria-label={`${action} ${title}`}
        onClick={onStart}
      >
        {isStarting && <LoaderCircleIcon className='size-3.5 animate-spin' />}
        {action}
      </Button>
    </li>
  );
}

type ActiveRowProps = {
  protection: Protection;
  onStop: () => void;
};

function ActiveRow({ protection, onStop }: ActiveRowProps) {
  const { title, state } = protection;

  return (
    <li className={cn(ROW, ENTER)}>
      <span className='bg-success/15 text-success-foreground flex size-8 shrink-0 items-center justify-center rounded-lg'>
        <CheckIcon className='size-4' />
      </span>
      <RowText title={title} line={state} />
      <Button
        variant='ghost'
        size='sm'
        className='text-muted-foreground'
        aria-label={`Turn off ${title}`}
        onClick={onStop}
      >
        Turn off
      </Button>
    </li>
  );
}

export default function AuthKit47() {
  const [protections, setProtections] = useState(FIRST_PROTECTIONS);
  const { schedule } = useTimeouts();
  const missing = protections.filter(({ power }) => power !== 'on');
  const active = protections.filter(({ power }) => power === 'on');
  const isComplete = missing.length === 0;

  function changePower(title: string, power: Power) {
    setProtections((current) =>
      current.map((protection) => {
        if (protection.title === title) {
          return { ...protection, power };
        }
        return protection;
      })
    );
  }

  function start(title: string) {
    changePower(title, 'starting');
    schedule(() => changePower(title, 'on'), TURN_ON_MS);
  }

  return (
    <AccountPanel
      className='max-w-xl'
      title='Account security'
      line={summaryOf(missing.length)}
    >
      {isComplete && (
        <p
          role='status'
          className={cn(
            'bg-success/10 text-success-foreground mx-4 mb-1 flex items-center gap-2 rounded-lg p-3 text-pretty sm:mx-5',
            ENTER
          )}
        >
          <ShieldCheckIcon className='size-4 shrink-0' />
          Nothing left to do. We write to you if that changes.
        </p>
      )}
      {!isComplete && (
        <>
          <h3 className={GROUP_LABEL}>To turn on, the most useful first</h3>
          <ul className='hairline-divide-y divide-border flex flex-col'>
            {missing.map((protection, position) => (
              <MissingRow
                key={protection.title}
                protection={protection}
                isFirst={position === 0}
                onStart={() => start(protection.title)}
              />
            ))}
          </ul>
        </>
      )}
      {active.length > 0 && (
        <>
          <h3 className={GROUP_LABEL}>On</h3>
          <ul className='hairline-divide-y divide-border flex flex-col pb-1'>
            {active.map((protection) => (
              <ActiveRow
                key={protection.title}
                protection={protection}
                onStop={() => changePower(protection.title, 'off')}
              />
            ))}
          </ul>
        </>
      )}
    </AccountPanel>
  );
}

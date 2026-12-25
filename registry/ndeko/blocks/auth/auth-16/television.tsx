'use client';

import { PlayIcon, RefreshCwIcon } from '@/registry/ndeko/lib/icons';
import { clockOf, StepSwap } from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { QrCode } from '@/registry/ndeko/ui/qr-code';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';
import { Wash } from '@/registry/ndeko/ui/wash';

import {
  codeAt,
  FILMS,
  LINK_PAGE,
  PERSON,
  PRODUCT_NAME,
  type Screen,
} from './data';

type WaitingScreenProps = {
  code: string;
  seconds: number;
  onNewCode: () => void;
};

function WaitingScreen({ code, seconds, onNewCode }: WaitingScreenProps) {
  return (
    <div className='flex flex-col items-center gap-8 sm:flex-row sm:justify-between'>
      <div className='flex min-w-0 flex-col gap-5 text-center sm:text-left'>
        <p className='text-xl font-semibold text-balance'>
          Sign in with your phone
        </p>
        <p className='text-muted-foreground text-sm text-pretty'>
          Scan the square, or open{' '}
          <span className='text-foreground font-medium'>{LINK_PAGE}</span> and
          type
        </p>
        <p className='text-3xl font-semibold tabular-nums sm:text-4xl'>
          {code}
        </p>
        <div className='flex flex-wrap items-center justify-center gap-3 sm:justify-start'>
          <p className='text-muted-foreground text-xs tabular-nums'>
            {`Changes in ${clockOf(seconds)}`}
          </p>
          <Button variant='outline' size='sm' onClick={onNewCode}>
            <RefreshCwIcon />
            New code
          </Button>
        </div>
      </div>
      <QrCode
        value={`https://${LINK_PAGE}?code=${code}`}
        label={`Sign-in code ${code}`}
      />
    </div>
  );
}

type StoppedScreenProps = {
  tone: 'error' | 'warning';
  title: string;
  line: string;
  onNewCode: () => void;
};

function StoppedScreen({ tone, title, line, onNewCode }: StoppedScreenProps) {
  return (
    <div className='flex flex-col items-center gap-4 text-center'>
      <StatusOrb tone={tone} />
      <p className='text-xl font-semibold text-balance'>{title}</p>
      <p className='text-muted-foreground text-sm text-pretty'>{line}</p>
      <Button size='lg' onClick={onNewCode}>
        Show a new code
      </Button>
    </div>
  );
}

type HomeScreenProps = {
  onSignOut: () => void;
};

function HomeScreen({ onSignOut }: HomeScreenProps) {
  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-center gap-3'>
        <Avatar seed={PERSON} className='size-10' />
        <p className='min-w-0 flex-1 truncate text-lg font-semibold'>
          {`Good evening, ${PERSON}`}
        </p>
        <Button variant='outline' size='sm' onClick={onSignOut}>
          Sign out
        </Button>
      </div>
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        {FILMS.map((film) => (
          <div key={film.name} className='flex min-w-0 flex-col gap-2'>
            <span
              aria-hidden='true'
              style={{ background: film.color }}
              className='flex aspect-[3/4] items-center justify-center rounded-lg text-white'
            >
              <PlayIcon className='size-6 opacity-80' />
            </span>
            <p className='truncate text-xs font-medium'>{film.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

type TelevisionProps = {
  screen: Screen;
  turn: number;
  seconds: number;
  onNewCode: () => void;
};

export function Television({
  screen,
  turn,
  seconds,
  onNewCode,
}: TelevisionProps) {
  return (
    <section
      aria-label={`${PRODUCT_NAME} on the television`}
      className='w-full'
    >
      <div className='bg-foreground/[0.08] hairline-ring ring-foreground/15 rounded-2xl p-2'>
        <div className='bg-background relative isolate flex min-h-[25rem] flex-col justify-center overflow-hidden rounded-lg p-6 sm:p-10'>
          <Wash shape='cover' />
          <StepSwap stepKey={screen}>
            {screen === 'waiting' && (
              <WaitingScreen
                code={codeAt(turn)}
                seconds={seconds}
                onNewCode={onNewCode}
              />
            )}
            {screen === 'expired' && (
              <StoppedScreen
                tone='warning'
                title='The code has expired'
                line='Codes last a short while so nobody else can use yours.'
                onNewCode={onNewCode}
              />
            )}
            {screen === 'denied' && (
              <StoppedScreen
                tone='error'
                title='This television was refused'
                line='Someone said no on the phone. Nobody was signed in.'
                onNewCode={onNewCode}
              />
            )}
            {screen === 'signed-in' && <HomeScreen onSignOut={onNewCode} />}
          </StepSwap>
        </div>
      </div>
      <div aria-hidden='true' className='mx-auto flex w-1/3 justify-between'>
        <span className='bg-foreground/20 h-4 w-1.5 rounded-b-full' />
        <span className='bg-foreground/20 h-4 w-1.5 rounded-b-full' />
      </div>
    </section>
  );
}

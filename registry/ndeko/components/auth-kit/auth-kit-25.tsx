'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  CheckIcon,
  ChevronsUpDownIcon,
  HomeIcon,
  ImagePlusIcon,
  InboxIcon,
  LoaderCircleIcon,
  SettingsIcon,
  UsersIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence, SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import { ENTER, slugOf } from './_parts/account-kit';
import { PicturePicker } from './_parts/account-picture';

const CHECK_MS = 600;

const CREATE_MS = 1200;

const MIN_SLUG = 3;

const TAKEN_SLUGS = ['fernhollow', 'tarn-and-ash', 'studio'];

const SHELL =
  'bg-card hairline-ring ring-border grid w-full min-w-0 max-w-3xl overflow-hidden rounded-2xl p-1.5 text-[13px] shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:grid-cols-[minmax(0,1fr)_15rem]';

const STAGE =
  'bg-foreground/[0.03] hidden flex-col gap-4 rounded-[calc(var(--radius-2xl)-0.375rem)] p-4 sm:flex';

const SKETCH_LINE = 'bg-foreground/[0.07] h-2 rounded-full';

const SKETCH_ROWS = [
  { icon: HomeIcon, width: '5rem' },
  { icon: InboxIcon, width: '3.5rem' },
  { icon: UsersIcon, width: '4.5rem' },
  { icon: SettingsIcon, width: '4rem' },
];

type SlugCheck = 'empty' | 'short' | 'checking' | 'free' | 'taken';

type Phase = 'editing' | 'creating' | 'created';

const CHECK_TONE: Record<SlugCheck, string> = {
  empty: 'text-muted-foreground',
  short: 'text-muted-foreground',
  checking: 'text-muted-foreground',
  free: 'text-success-foreground',
  taken: 'text-destructive-ink',
};

const CHECK_GLYPH: Partial<Record<SlugCheck, React.ReactNode>> = {
  checking: (
    <LoaderCircleIcon className='text-muted-foreground size-4 animate-spin' />
  ),
  free: <CheckIcon className='text-success-foreground size-4' />,
  taken: <XIcon className='text-destructive-ink size-4' />,
};

function checkOf(slug: string, checkedSlug: string): SlugCheck {
  if (slug === '') {
    return 'empty';
  }
  if (slug.length < MIN_SLUG) {
    return 'short';
  }
  if (slug !== checkedSlug) {
    return 'checking';
  }
  if (TAKEN_SLUGS.includes(slug)) {
    return 'taken';
  }
  return 'free';
}

function checkLineOf(check: SlugCheck, slug: string) {
  switch (check) {
    case 'empty':
      return 'Lowercase letters, numbers and dashes';
    case 'short':
      return `Use at least ${MIN_SLUG} characters`;
    case 'checking':
      return 'Checking this address';
    case 'free':
      return `${slug} is free`;
    case 'taken':
      return `${slug} is already used`;
  }
}

function glyphKeyOf(check: SlugCheck) {
  const hasGlyph = check in CHECK_GLYPH;
  if (hasGlyph) {
    return check;
  }
  return 'none';
}

function typedSlugOf(text: string) {
  const lower = text.toLowerCase();
  const dashed = lower.replace(/[ _.]/g, '-');
  return dashed.replace(/[^a-z0-9-]/g, '');
}

function nameProblemOf(name: string) {
  if (name.trim() === '') {
    return 'Give your organisation a name';
  }
  return null;
}

type MarkProps = {
  name: string;
  picture: string | null;
  className: string;
};

function Mark({ name, picture, className }: MarkProps) {
  if (picture) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- registry items land in any React app, where next/image may not exist
      <img src={picture} alt='' className={className} />
    );
  }
  return <CompanyMark seed={name} className={className} />;
}

type SketchProps = {
  name: string;
  picture: string | null;
};

function Sketch({ name, picture }: SketchProps) {
  return (
    <div aria-hidden='true' className={STAGE}>
      <div className='bg-card hairline-ring ring-border flex items-center gap-2 rounded-lg p-2'>
        <Mark
          name={name}
          picture={picture}
          className='size-7 shrink-0 rounded-md object-cover'
        />
        <span className='min-w-0 flex-1 truncate text-xs font-medium'>
          {name}
        </span>
        <ChevronsUpDownIcon className='text-muted-foreground size-3.5 shrink-0' />
      </div>
      <div className='text-muted-foreground flex flex-col gap-3.5 px-2'>
        {SKETCH_ROWS.map(({ icon: RowIcon, width }) => (
          <div key={width} className='flex items-center gap-2.5'>
            <RowIcon className='size-4' />
            <span className={SKETCH_LINE} style={{ width }} />
          </div>
        ))}
      </div>
      <p className='text-muted-foreground mt-auto text-xs text-pretty'>
        This is how your team will see it in the switcher
      </p>
    </div>
  );
}

export default function AuthKit25() {
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [editedSlug, setEditedSlug] = useState<string | null>(null);
  const [checkedSlug, setCheckedSlug] = useState('');
  const [picture, setPicture] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('editing');
  const { schedule } = useTimeouts();
  const slug = editedSlug ?? slugOf(name);
  const check = checkOf(slug, checkedSlug);
  const shownName = name.trim() || 'Your organisation';
  const isTaken = check === 'taken';
  const isCreated = phase === 'created';
  const suggestion = `${slug}-team`;

  useEffect(() => {
    const timer = setTimeout(() => setCheckedSlug(slug), CHECK_MS);
    return () => clearTimeout(timer);
  }, [slug]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = nameProblemOf(name);
    setNameError(problem);
    const isReady = check === 'free' && phase === 'editing';
    if (problem || !isReady) {
      return;
    }
    setPhase('creating');
    schedule(() => setPhase('created'), CREATE_MS);
  }

  function changeName(value: string) {
    setName(value);
    setNameError(null);
  }

  function changeSlug(value: string) {
    const typedSlug = typedSlugOf(value);
    setEditedSlug(typedSlug);
  }

  function startAgain() {
    setName('');
    setEditedSlug(null);
    setPicture(null);
    setPhase('editing');
  }

  return (
    <section aria-label='Create an organisation' className={SHELL}>
      {isCreated && (
        <div className='flex flex-col items-start justify-center gap-5 p-5 sm:p-6'>
          <DrawnCheck tone='success' />
          <div role='status' className='flex min-w-0 flex-col gap-1'>
            <h2 className='text-lg font-semibold text-balance'>
              {shownName} is ready
            </h2>
            <p className='text-muted-foreground text-pretty'>
              You are its owner. It lives at halden.example/{slug}.
            </p>
          </div>
          <div className='flex flex-wrap gap-2'>
            <Button onClick={() => toast('The organisation would open here')}>
              Open organisation
            </Button>
            <Button variant='ghost' onClick={startAgain}>
              Create another
            </Button>
          </div>
        </div>
      )}
      {!isCreated && (
        <form
          noValidate
          onSubmit={submit}
          className='flex min-w-0 flex-col gap-5 p-4 sm:p-6'
        >
          <div className='flex flex-col gap-1'>
            <h2 className='text-lg font-semibold text-balance'>
              Create an organisation
            </h2>
            <p className='text-muted-foreground text-pretty'>
              A shared home for your projects, people and billing.
            </p>
          </div>
          <PicturePicker
            shape='square'
            label='Organisation logo'
            onPicture={setPicture}
            fallback={<ImagePlusIcon className='size-5' />}
          />
          <Field invalid={nameError !== null} className='gap-0'>
            <FieldLabel className='mb-1.5'>Name</FieldLabel>
            <Input
              autoComplete='organization'
              placeholder='Fernhollow'
              value={name}
              onValueChange={changeName}
            />
            <ErrorPresence error={nameError} />
          </Field>
          <Field invalid={isTaken} className='gap-1.5'>
            <FieldLabel>Address</FieldLabel>
            <div className='relative'>
              <span className='text-muted-foreground pointer-events-none absolute inset-y-0 start-0 flex items-center ps-2.5 text-base md:text-[13px]'>
                halden.example/
              </span>
              <Input
                autoComplete='off'
                spellCheck={false}
                placeholder='fernhollow'
                value={slug}
                onValueChange={changeSlug}
                className='ps-[8.25rem] pe-9 md:ps-[6.75rem]'
              />
              <span className='absolute inset-y-0 end-2.5 flex items-center'>
                <Swap swapKey={glyphKeyOf(check)}>{CHECK_GLYPH[check]}</Swap>
              </span>
            </div>
            <div className='flex min-h-7 flex-wrap items-center justify-between gap-2'>
              <p
                aria-live='polite'
                className={cn('text-xs', CHECK_TONE[check])}
              >
                {checkLineOf(check, slug)}
              </p>
              {isTaken && (
                <Button
                  type='button'
                  variant='secondary'
                  size='sm'
                  className={cn('rounded-md', ENTER)}
                  onClick={() => setEditedSlug(suggestion)}
                >
                  Use {suggestion}
                </Button>
              )}
            </div>
          </Field>
          <SubmitButton
            label='Create organisation'
            workingLabel='Creating'
            isWorking={phase === 'creating'}
          />
        </form>
      )}
      <Sketch name={shownName} picture={picture} />
    </section>
  );
}

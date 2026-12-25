'use client';

import { Field as FieldPrimitive } from '@base-ui/react/field';
import { useState } from 'react';
import { toast } from 'sonner';

import { ClockIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { AvatarArt } from '@/registry/ndeko/ui/avatar-art';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { ChoiceMenu } from './choice-menu';
import {
  artOf,
  BIO_LIMIT,
  bioLengthOf,
  changeBio,
  changeDraft,
  changeName,
  discard,
  FIRST_EDITOR,
  isChanged,
  save,
  zoneLabelOf,
  ZONES,
  type EditorProps,
  type Profile,
} from './model';
import { Picture } from './picture';

const CARD =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

function Details({ editor, setEditor }: EditorProps) {
  const { draft, nameError, bioError } = editor;

  return (
    <section className='flex flex-col gap-4'>
      <div className='grid gap-4 @lg:grid-cols-2'>
        <Field invalid={nameError !== null} className='gap-0'>
          <FieldLabel className='mb-1.5'>Name</FieldLabel>
          <Input
            value={draft.name}
            autoComplete='name'
            onValueChange={(name) => setEditor((now) => changeName(now, name))}
          />
          <ErrorPresence error={nameError} />
        </Field>
        <Field className='gap-0'>
          <FieldLabel className='mb-1.5'>Role</FieldLabel>
          <Input
            value={draft.role}
            placeholder='What you do here'
            onValueChange={(role) =>
              setEditor((now) => changeDraft(now, { role }))
            }
          />
        </Field>
      </div>
      <Field invalid={bioError !== null} className='gap-0'>
        <div className='mb-1.5 flex items-baseline justify-between gap-2'>
          <FieldLabel>About you</FieldLabel>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {`${bioLengthOf(draft)} of ${BIO_LIMIT}`}
          </span>
        </div>
        <FieldPrimitive.Control
          render={<Textarea rows={3} />}
          aria-label='About you'
          value={draft.bio}
          onValueChange={(bio) => setEditor((now) => changeBio(now, bio))}
        />
        <ErrorPresence error={bioError} />
      </Field>
      <div className='flex flex-col gap-1.5'>
        <p className='text-[13px] font-medium'>Time zone</p>
        <ChoiceMenu
          label='Time zone'
          value={draft.zone}
          choices={ZONES}
          onChange={(zone) => setEditor((now) => changeDraft(now, { zone }))}
          className='w-full @lg:w-64'
        />
      </div>
    </section>
  );
}

type PreviewProps = {
  profile: Profile;
};

function Preview({ profile }: PreviewProps) {
  return (
    <aside className='flex flex-col gap-2 @3xl:sticky @3xl:top-8'>
      <p className='text-muted-foreground px-1 text-xs'>What your team sees</p>
      <div
        className={cn(
          CARD,
          'flex flex-col items-center gap-3 px-5 py-6 text-center'
        )}
      >
        <AvatarArt options={artOf(profile)} className='size-24' />
        <div className='max-w-full min-w-0'>
          <p className='truncate text-base font-semibold'>{profile.name}</p>
          <p className='text-muted-foreground truncate text-[13px]'>
            {profile.role}
          </p>
        </div>
        <p className='text-[13px] leading-relaxed text-pretty wrap-anywhere'>
          {profile.bio}
        </p>
        <p className='text-muted-foreground flex items-center gap-1.5 text-xs'>
          <ClockIcon className='size-3.5' />
          {zoneLabelOf(profile)}
        </p>
      </div>
    </aside>
  );
}

export default function Settings08() {
  const [editor, setEditor] = useState(FIRST_EDITOR);
  const hasChanges = isChanged(editor);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const next = save(editor);
    setEditor(next);
    if (!isChanged(next)) {
      toast.success('Profile saved');
    }
  }

  return (
    <div className='bg-background text-foreground @container min-h-dvh w-full px-4 py-8'>
      <form
        noValidate
        onSubmit={submit}
        className='mx-auto flex max-w-4xl flex-col gap-6'
      >
        <header className='flex flex-wrap items-center justify-between gap-3'>
          <div className='min-w-0'>
            <h1 className='text-xl font-semibold'>Profile</h1>
            <p className='text-muted-foreground text-[13px]'>
              How the rest of Saltbox Maps sees you.
            </p>
          </div>
          <div className='flex gap-2'>
            <Button
              type='button'
              variant='ghost'
              disabled={!hasChanges}
              onClick={() => setEditor(discard)}
            >
              Discard
            </Button>
            <Button type='submit' disabled={!hasChanges}>
              Save profile
            </Button>
          </div>
        </header>
        <div className='grid grid-cols-1 items-start gap-6 @3xl:grid-cols-[minmax(0,1fr)_17rem]'>
          <div className={cn(CARD, 'flex min-w-0 flex-col gap-8 p-5')}>
            <Picture editor={editor} setEditor={setEditor} />
            <Details editor={editor} setEditor={setEditor} />
          </div>
          <Preview profile={editor.draft} />
        </div>
      </form>
      <LiveRegion message={editor.spoken} />
    </div>
  );
}

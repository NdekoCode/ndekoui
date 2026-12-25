'use client';

import { useEffect, useId, useState } from 'react';

import { useFileUpload } from '@/registry/ndeko/hooks/use-file-upload';
import {
  ImageUpIcon,
  RefreshCwIcon,
  Trash2Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AvatarArt, type ArtOptions } from '@/registry/ndeko/ui/avatar-art';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { MorphButton, type MorphState } from '@/registry/ndeko/ui/morph-button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { ArtOption, CARD, ENTER } from './_parts/art-option';

const PLACES = [0, 1, 2, 3, 4, 5, 6, 7];

const SAVE_MS = 900;

const DONE_MS = 1400;

const MOST_BYTES = 2 * 1024 * 1024;

const DROP_ZONE =
  'hover:bg-foreground/[0.03] focus-visible:ring-ring/30 flex min-h-40 w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-foreground/20 px-4 text-center outline-none transition-colors duration-150 focus-visible:ring-[3px] data-dragging:border-primary data-dragging:bg-primary/5';

type PictureSource = 'pick' | 'upload';

const SOURCES: Segment<PictureSource>[] = [
  { value: 'pick', label: 'Pick one' },
  { value: 'upload', label: 'Upload a photo' },
];

const LABELS: Record<MorphState, string> = {
  idle: 'Save profile',
  busy: 'Saving',
  done: 'Saved',
};

function artAt(number: number): ArtOptions {
  const seed = `profile ${number}`;
  const isCritter = number % 4 === 3;
  if (isCritter) {
    return { seed, style: 'critter' };
  }
  return { seed, style: 'face' };
}

function nameProblemOf(name: string) {
  if (name.trim() === '') {
    return 'Write the name your team will see';
  }
  return '';
}

function dropTextOf(hasPhoto: boolean) {
  if (hasPhoto) {
    return 'Choose another photo';
  }
  return 'Drop a photo or choose a file';
}

export default function AvatarGenerator06() {
  const nameId = useId();
  const problemId = useId();
  const [upload, actions] = useFileUpload({
    accept: 'image/*',
    maxSize: MOST_BYTES,
  });
  const [source, setSource] = useState<PictureSource>('pick');
  const [page, setPage] = useState(0);
  const [chosen, setChosen] = useState(0);
  const [name, setName] = useState('Aurelio Conti');
  const [problem, setProblem] = useState('');
  const [state, setState] = useState<MorphState>('idle');
  const photo = upload.files[0]?.preview;
  const hasPhoto = photo !== undefined;
  const isUploading = source === 'upload';
  const showsPhoto = isUploading && hasPhoto;
  const isMissing = isUploading && !hasPhoto;

  // NOTE: the upload hook frees a removed photo, but not the one still shown when the form unmounts.
  useEffect(() => {
    if (!photo) {
      return;
    }
    return () => URL.revokeObjectURL(photo);
  }, [photo]);

  useEffect(() => {
    if (state === 'busy') {
      const timer = setTimeout(() => setState('done'), SAVE_MS);
      return () => clearTimeout(timer);
    }
    if (state === 'done') {
      const timer = setTimeout(() => setState('idle'), DONE_MS);
      return () => clearTimeout(timer);
    }
  }, [state]);

  function changeName(next: string) {
    setName(next);
    setProblem('');
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = nameProblemOf(name);
    setProblem(found);
    const isIdle = state === 'idle';
    const isReady = found === '' && !isMissing;
    if (isIdle && isReady) {
      setState('busy');
    }
  }

  return (
    <form
      aria-label='Profile'
      onSubmit={save}
      className={cn(CARD, 'flex w-full max-w-md flex-col gap-5 p-5')}
    >
      <div className='flex items-center gap-4'>
        {showsPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element -- registry items land in any React app, where next/image may not exist
          <img
            src={photo}
            alt='Your photo'
            className={cn('size-16 shrink-0 rounded-full object-cover', ENTER)}
          />
        ) : (
          <AvatarArt
            options={artAt(chosen)}
            label='Your avatar'
            className='size-16 shrink-0'
          />
        )}
        <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
          <label htmlFor={nameId} className='text-[13px] font-medium'>
            Display name
          </label>
          <Input
            id={nameId}
            aria-invalid={problem !== ''}
            aria-describedby={problemId}
            value={name}
            onValueChange={changeName}
          />
          <p
            id={problemId}
            role='alert'
            className='text-destructive-ink text-xs empty:hidden'
          >
            {problem}
          </p>
        </div>
      </div>
      <Segments
        label='Where the picture comes from'
        value={source}
        segments={SOURCES}
        onValueChange={setSource}
      />
      <input
        {...actions.getInputProps({
          className: 'sr-only',
          'aria-label': 'Photo file',
          tabIndex: -1,
        })}
      />
      {isUploading ? (
        <div key='upload' className='flex flex-col gap-2'>
          <button
            type='button'
            className={DROP_ZONE}
            data-dragging={upload.isDragging || undefined}
            onClick={actions.openFileDialog}
            onDragEnter={actions.handleDragEnter}
            onDragLeave={actions.handleDragLeave}
            onDragOver={actions.handleDragOver}
            onDrop={actions.handleDrop}
          >
            <ImageUpIcon className='text-muted-foreground size-5' />
            <span className='text-[13px] font-medium'>
              {dropTextOf(hasPhoto)}
            </span>
            <span className='text-muted-foreground text-xs'>
              Up to 2 MB, it stays on this page
            </span>
          </button>
          <p role='alert' className='text-destructive-ink text-xs empty:hidden'>
            {upload.errors[0]}
          </p>
          {hasPhoto && (
            <Button
              variant='ghost'
              size='sm'
              className='text-muted-foreground self-start'
              onClick={actions.clearFiles}
            >
              <Trash2Icon />
              Remove the photo
            </Button>
          )}
        </div>
      ) : (
        <div key='pick' className='flex flex-col gap-2'>
          <div
            key={page}
            role='group'
            aria-label='Avatars'
            className={cn('grid grid-cols-4 gap-1', ENTER)}
          >
            {PLACES.map((place) => {
              const number = page * PLACES.length + place;
              return (
                <ArtOption
                  key={place}
                  options={artAt(number)}
                  label={`Avatar ${place + 1}`}
                  showsLabel={false}
                  className='size-14'
                  isSelected={chosen === number}
                  onPick={() => setChosen(number)}
                />
              );
            })}
          </div>
          <Button
            variant='ghost'
            size='sm'
            className='text-muted-foreground self-start'
            onClick={() => setPage(page + 1)}
          >
            <RefreshCwIcon />
            Show eight others
          </Button>
        </div>
      )}
      <MorphButton
        type='submit'
        className='w-full'
        state={state}
        labels={LABELS}
        disabled={isMissing}
      />
    </form>
  );
}

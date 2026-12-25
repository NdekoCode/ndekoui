'use client';

import { useEffect, useEffectEvent } from 'react';

import { useFileUpload } from '@/registry/ndeko/hooks/use-file-upload';
import { Button } from '@/registry/ndeko/ui/button';

const ACCEPTED_TYPES = 'image/png,image/jpeg,image/webp';

const MAX_BYTES = 2 * 1024 * 1024;

const PICTURE =
  'size-full object-cover transition-opacity duration-200 starting:opacity-0';

export type PictureShape = 'round' | 'square';

const FRAMES: Record<PictureShape, string> = {
  round:
    'bg-foreground/[0.04] text-muted-foreground flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full',
  square:
    'bg-foreground/[0.04] text-muted-foreground flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl',
};

function actionOf(hasPicture: boolean) {
  if (hasPicture) {
    return 'Replace';
  }
  return 'Upload';
}

type PicturePickerProps = {
  shape: PictureShape;
  label: string;
  onPicture: (url: string | null) => void;
  fallback: React.ReactNode;
};

export function PicturePicker({
  shape,
  label,
  onPicture,
  fallback,
}: PicturePickerProps) {
  const [upload, actions] = useFileUpload({
    accept: ACCEPTED_TYPES,
    maxSize: MAX_BYTES,
  });
  const picture = upload.files[0]?.preview ?? null;
  const error = upload.errors[0];
  const action = actionOf(picture !== null);
  const reportPicture = useEffectEvent(onPicture);

  useEffect(() => {
    reportPicture(picture);
  }, [picture]);

  return (
    <div className='flex items-center gap-4'>
      <span className={FRAMES[shape]}>
        {picture && (
          // eslint-disable-next-line @next/next/no-img-element -- registry items land in any React app, where next/image may not exist
          <img src={picture} alt={label} className={PICTURE} />
        )}
        {!picture && fallback}
      </span>
      <div className='flex min-w-0 flex-col items-start gap-1.5'>
        <div className='flex items-center gap-1.5'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            className='rounded-md'
            onClick={actions.openFileDialog}
            aria-label={`${action} ${label}`}
          >
            {action}
          </Button>
          {picture && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={actions.clearFiles}
              aria-label={`Remove ${label}`}
            >
              Remove
            </Button>
          )}
        </div>
        <p
          aria-live='polite'
          className='text-muted-foreground text-xs text-pretty'
        >
          {error && <span className='text-destructive-ink'>{error}</span>}
          {!error && 'PNG, JPEG or WebP, up to 2 MB'}
        </p>
      </div>
      <input
        {...actions.getInputProps()}
        className='sr-only'
        aria-label={label}
        tabIndex={-1}
      />
    </div>
  );
}

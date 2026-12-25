'use client';

import { useEffect } from 'react';

import {
  useFileUpload,
  type FileWithPreview,
} from '@/registry/ndeko/hooks/use-file-upload';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';

import { usePageFocus } from './parts';

const MAX_BYTES = 2 * 1024 * 1024;

function uploadLabelOf(hasImage: boolean) {
  if (hasImage) {
    return 'Replace';
  }
  return 'Upload logo';
}

export function useOwnedUrl(url: string | null | undefined) {
  useEffect(() => {
    if (!url) {
      return;
    }
    return () => URL.revokeObjectURL(url);
  }, [url]);
}

type LogoTileProps = {
  initial: string;
  color: string;
  preview: string | null;
};

export function LogoTile({ initial, color, preview }: LogoTileProps) {
  return (
    <span
      aria-hidden='true'
      style={{ backgroundColor: color }}
      className='hairline-ring ring-foreground/10 flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl text-xl font-semibold text-white transition-colors duration-200'
    >
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt='' className='size-full object-cover' />
      )}
      {!preview && <Swap swapKey={initial}>{initial}</Swap>}
    </span>
  );
}

type LogoFieldProps = LogoTileProps & {
  onPreviewChange: (preview: string | null) => void;
};

export function LogoField({
  initial,
  color,
  preview,
  onPreviewChange,
}: LogoFieldProps) {
  const { focusTitle } = usePageFocus();
  const [upload, actions] = useFileUpload({
    accept: 'image/*',
    maxSize: MAX_BYTES,
    onFilesAdded: keep,
  });
  const [problem] = upload.errors;
  const hasImage = preview !== null;

  useOwnedUrl(upload.files[0]?.preview);

  // NOTE: the hook frees its own preview as soon as another file is tried, even a refused one.
  function keep([added]: FileWithPreview[]) {
    if (added.file instanceof File) {
      onPreviewChange(URL.createObjectURL(added.file));
    }
  }

  function remove() {
    actions.clearFiles();
    onPreviewChange(null);
    focusTitle();
  }

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex items-center gap-4'>
        <LogoTile initial={initial} color={color} preview={preview} />
        <div className='flex flex-col gap-1.5'>
          <div className='relative flex flex-wrap gap-1.5'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={actions.openFileDialog}
            >
              {uploadLabelOf(hasImage)}
            </Button>
            {hasImage && (
              <Button type='button' variant='ghost' size='sm' onClick={remove}>
                Remove
              </Button>
            )}
            <input
              {...actions.getInputProps()}
              tabIndex={-1}
              aria-label='Logo file'
              className='sr-only'
            />
          </div>
          <p className='text-muted-foreground text-xs'>
            A square image, up to 2 MB
          </p>
        </div>
      </div>
      {problem && (
        <p role='alert' className='text-destructive-ink text-xs'>
          {problem}
        </p>
      )}
    </div>
  );
}

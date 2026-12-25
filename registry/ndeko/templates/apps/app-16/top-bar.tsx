'use client';

import { DownloadIcon } from '@/registry/ndeko/lib/icons';
import { avatarDataUrl } from '@/registry/ndeko/ui/avatar-art';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments } from '@/registry/ndeko/ui/segments';

import { SIZES, type FileSize } from './data';
import { fileNameOf, withName, type StudioProps } from './model';

const SIZE_SEGMENTS = SIZES.map((size) => ({ value: size, label: size }));

export function TopBar({ studio, setStudio }: StudioProps) {
  const { art, size } = studio;
  const address = avatarDataUrl(art, Number(size));

  function rename(name: string) {
    setStudio((current) => withName(current, name));
  }

  function changeSize(next: FileSize) {
    setStudio((current) => ({ ...current, size: next }));
  }

  return (
    <header className='flex shrink-0 items-center gap-3 px-4 py-3'>
      <h1 className='hidden shrink-0 text-sm font-semibold @2xl:block'>
        Avatar studio
      </h1>
      <div
        onKeyDown={(event) => event.stopPropagation()}
        className='min-w-0 flex-1 @2xl:ml-4 @2xl:max-w-64'
      >
        <Input
          aria-label='Name of the avatar'
          placeholder='Name'
          autoComplete='off'
          maxLength={40}
          value={art.seed}
          onValueChange={rename}
        />
      </div>
      <div className='ml-auto hidden items-center gap-2 @2xl:flex'>
        <span className='text-muted-foreground text-xs'>Pixels</span>
        <Segments
          label='Size of the file'
          value={size}
          segments={SIZE_SEGMENTS}
          onValueChange={changeSize}
        />
      </div>
      <Button
        nativeButton={false}
        render={<a href={address} download={fileNameOf(art)} />}
      >
        <DownloadIcon />
        Download SVG
      </Button>
    </header>
  );
}

'use client';

import { XIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Progress, ProgressLabel } from '@/registry/ndeko/ui/progress';

import { cancelUpload, sizeWordsOf, type Upload } from './model';
import { KIND_ICON } from './parts';
import type { Store } from './store';

function stateOf(upload: Upload) {
  const size = sizeWordsOf(upload.size);
  if (upload.share === 0) {
    return `Waiting, ${size}`;
  }
  const percent = Math.round(upload.share * 100);
  return `${percent}% of ${size}`;
}

type UploadsProps = {
  store: Store;
};

type UploadRowProps = UploadsProps & {
  upload: Upload;
};

function UploadRow({ store, upload }: UploadRowProps) {
  const { id, name } = upload;
  const KindIcon = KIND_ICON[upload.kind];

  return (
    <li className='flex items-center gap-2.5 py-1.5 [&>svg]:size-4 [&>svg]:shrink-0'>
      <KindIcon />
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <div className='flex items-baseline justify-between gap-2 text-xs'>
          <span className='truncate font-medium'>{name}</span>
          <span className='text-muted-foreground shrink-0 tabular-nums'>
            {stateOf(upload)}
          </span>
        </div>
        <Progress value={upload.share * 100}>
          <ProgressLabel className='sr-only'>Upload of {name}</ProgressLabel>
        </Progress>
      </div>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={`Cancel the upload of ${name}`}
        onClick={() => store.act((cabinet) => cancelUpload(cabinet, id))}
      >
        <XIcon />
      </Button>
    </li>
  );
}

export function Uploads({ store }: UploadsProps) {
  const { uploads } = store.cabinet;
  if (uploads.length === 0) {
    return null;
  }

  return (
    <section
      aria-label='Uploads'
      className='bg-popover hairline-ring ring-border absolute inset-x-3 bottom-3 z-10 flex flex-col rounded-xl p-3 shadow-lg shadow-black/8 transition-[opacity,translate] duration-200 @4xl:start-auto @4xl:w-80 starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0'
    >
      <h2 className='pb-1 text-[13px] font-medium'>
        Uploading {countOf(uploads.length, 'file')}
      </h2>
      <ul className='flex flex-col'>
        {uploads.map((upload) => (
          <UploadRow key={upload.id} store={store} upload={upload} />
        ))}
      </ul>
    </section>
  );
}

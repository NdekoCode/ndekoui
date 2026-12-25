'use client';

import { Button } from '@/registry/ndeko/ui/button';

import {
  batchLineOf,
  isBatchRunning,
  picturesOf,
  savedPicturesOf,
  showShelf,
  type Batch,
  type StudioProps,
} from './model';
import { PictureTile } from './picture-view';

const PICTURES = 'grid grid-cols-2 items-start gap-2 @2xl:grid-cols-4';

type BatchSectionProps = {
  batch: Batch;
  onOpen: (id: number) => void;
};

function BatchSection({ batch, onOpen }: BatchSectionProps) {
  return (
    <section aria-label={batch.prompt} className='flex flex-col gap-2.5'>
      <div className='flex flex-col gap-0.5'>
        <h2 className='text-sm font-medium text-pretty'>{batch.prompt}</h2>
        <p className='text-muted-foreground text-xs tabular-nums'>
          {batchLineOf(batch)}
        </p>
      </div>
      <div className={PICTURES} aria-busy={isBatchRunning(batch)}>
        {picturesOf(batch).map((picture) => (
          <PictureTile key={picture.id} picture={picture} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}

export function Generations({ studio, setStudio }: StudioProps) {
  const { batches } = studio;
  const isEmpty = batches.length === 0;

  function show(id: number) {
    setStudio((current) => ({ ...current, open: id }));
  }

  return (
    <div className='flex flex-col gap-8'>
      {isEmpty && (
        <p className='text-muted-foreground py-24 text-center text-[13px]'>
          Nothing drawn yet. Describe a picture below.
        </p>
      )}
      {batches.map((batch) => (
        <BatchSection key={batch.id} batch={batch} onOpen={show} />
      ))}
    </div>
  );
}

export function Collection({ studio, setStudio }: StudioProps) {
  const pictures = savedPicturesOf(studio);

  function show(id: number) {
    setStudio((current) => ({ ...current, open: id }));
  }

  if (pictures.length === 0) {
    return (
      <div className='flex flex-col items-center gap-1 py-24 text-center'>
        <p className='text-sm font-medium'>The collection is empty</p>
        <p className='text-muted-foreground max-w-72 text-xs text-pretty'>
          Open a picture and save it to find it here.
        </p>
        <Button
          variant='outline'
          className='mt-3'
          onClick={() =>
            setStudio((current) => showShelf(current, 'Generations'))
          }
        >
          See generations
        </Button>
      </div>
    );
  }
  return (
    <div className={PICTURES}>
      {pictures.map((picture) => (
        <PictureTile key={picture.id} picture={picture} onOpen={show} />
      ))}
    </div>
  );
}

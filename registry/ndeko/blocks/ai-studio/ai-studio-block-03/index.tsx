'use client';

import { useId, useState } from 'react';

import { BookmarkIcon, BrushIcon, UndoIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { focusOn } from '@/registry/ndeko/ui/page-moves';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import {
  IDEAS,
  RATIO_CLASSES,
  RATIO_LABELS,
  STARTING_ORDER,
  STARTING_SHOTS,
  STYLES,
  altOf,
  listed,
  shotsOf,
  withKept,
  type Order,
  type Ratio,
  type Shot,
} from './data';
import { Detail } from './detail';
import { ENTER, HINT, WELL, useDelay } from './panel';
import { Picture } from './picture';

const DRAW_MS = 1600;

const SEED_STEP = 71;

const TILE =
  'group focus-visible:ring-ring/50 relative block w-full cursor-pointer overflow-hidden rounded-lg outline-none transition-[box-shadow,scale] duration-150 focus-visible:ring-[3px] active:scale-[0.99] motion-reduce:active:scale-100';

const RATIO_SEGMENTS: Segment<Ratio>[] = [
  { value: 'square', label: RATIO_LABELS.square },
  { value: 'wide', label: RATIO_LABELS.wide },
  { value: 'tall', label: RATIO_LABELS.tall },
];

type Filter = 'all' | 'kept';

const FILTER_SEGMENTS: Segment<Filter>[] = [
  { value: 'all', label: 'All' },
  { value: 'kept', label: 'Kept' },
];

type Removed = {
  place: number;
  shot: Shot;
};

function statusOf(shown: number, isDrawing: boolean, waiting: number) {
  if (isDrawing) {
    return `Drawing ${countOf(waiting, 'picture')}`;
  }
  return countOf(shown, 'picture');
}

function emptyLineOf(showsKept: boolean) {
  if (showsKept) {
    return 'Nothing kept yet. Open a picture and keep it.';
  }
  return 'No picture yet. Describe one above.';
}

function nextIdOf(shots: Shot[], removed: Removed | null) {
  const ids = shots.map((shot) => shot.id);
  const removedId = removed?.shot.id ?? -1;
  return Math.max(removedId, ...ids) + 1;
}

export default function AiStudioBlock03() {
  const [shots, setShots] = useState(STARTING_SHOTS);
  const [order, setOrder] = useState(STARTING_ORDER);
  const [drawing, setDrawing] = useState(STARTING_ORDER);
  const [isDrawing, setIsDrawing] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [removed, setRemoved] = useState<Removed | null>(null);
  const baseId = useId();
  const showsKept = filter === 'kept';
  const shown = listed(shots, showsKept);
  const detail = shots.find((shot) => shot.id === openId);
  const isBlank = order.prompt.trim() === '';
  const waitsHere = isDrawing && !showsKept;
  const isEmpty = shown.length === 0 && !waitsHere;

  useDelay(isDrawing, DRAW_MS, () => {
    const fresh = shotsOf(drawing, nextIdOf(shots, removed));
    setShots([...shots, ...fresh]);
    setIsDrawing(false);
  });

  function tileIdOf(id: number) {
    return `${baseId}-${id}`;
  }

  function changeOrder(change: Partial<Order>) {
    setOrder({ ...order, ...change });
  }

  function changeStyle(style: string | null) {
    if (style !== null) {
      changeOrder({ style });
    }
  }

  function startDrawing(next: Order) {
    setDrawing(next);
    setFilter('all');
    setIsDrawing(true);
  }

  function draw() {
    const next = { ...order, seed: order.seed + SEED_STEP };
    setOrder(next);
    startDrawing(next);
  }

  function vary({ prompt, style, ratio, seed }: Shot) {
    startDrawing({ ...order, prompt, style, ratio, seed: seed + 1 });
  }

  function reuse({ prompt, style, ratio }: Shot) {
    changeOrder({ prompt, style, ratio });
  }

  function remove(shot: Shot) {
    setRemoved({ place: shots.indexOf(shot), shot });
    setShots(shots.filter((entry) => entry.id !== shot.id));
    setOpenId(null);
  }

  function bringBack() {
    if (!removed) {
      return;
    }
    setShots(shots.toSpliced(removed.place, 0, removed.shot));
    setRemoved(null);
  }

  function close(shot: Shot) {
    setOpenId(null);
    focusOn(tileIdOf(shot.id));
  }

  return (
    <div className='bg-background text-foreground @container min-h-dvh w-full'>
      <div className='mx-auto flex max-w-6xl flex-col gap-5 p-4 @3xl:p-6'>
        <header className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <h1 className='text-lg font-semibold'>Image studio</h1>
            <p className='text-muted-foreground text-[13px]'>
              Describe a landscape, keep the good ones, vary the best.
            </p>
          </div>
          <p className={HINT}>
            Simulated: the pictures are drawn from their seed.
          </p>
        </header>
        <section
          aria-label='New pictures'
          className='bg-card hairline-ring ring-border flex flex-col gap-3 rounded-xl p-4'
        >
          <Textarea
            value={order.prompt}
            aria-label='Describe the picture'
            placeholder='Describe the picture'
            onChange={(event) => changeOrder({ prompt: event.target.value })}
          />
          <div className='flex flex-wrap gap-1.5'>
            {IDEAS.map((idea) => (
              <Button
                key={idea}
                size='sm'
                variant='ghost'
                onClick={() => changeOrder({ prompt: idea })}
              >
                {idea}
              </Button>
            ))}
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <Select value={order.style} onValueChange={changeStyle}>
              <SelectTrigger aria-label='Style' className='w-40'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STYLES.map((style) => (
                  <SelectItem key={style} value={style}>
                    {style}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Segments
              value={order.ratio}
              segments={RATIO_SEGMENTS}
              label='Shape'
              onValueChange={(ratio) => changeOrder({ ratio })}
            />
            <Button
              className='ms-auto'
              disabled={isBlank || isDrawing}
              onClick={draw}
            >
              <BrushIcon />
              Draw 4 pictures
            </Button>
          </div>
        </section>
        <div
          className={cn(
            'grid gap-5',
            detail && '@4xl:grid-cols-[minmax(0,1fr)_20rem] @4xl:items-start'
          )}
        >
          <section
            aria-label='Gallery'
            className='@container flex min-w-0 flex-col gap-3'
          >
            <div className='flex min-h-8 flex-wrap items-center gap-3'>
              <Segments
                value={filter}
                segments={FILTER_SEGMENTS}
                label='Pictures to show'
                onValueChange={setFilter}
              />
              <span role='status' className={HINT}>
                {statusOf(shown.length, isDrawing, drawing.count)}
              </span>
              {removed && (
                <Button
                  size='sm'
                  variant='ghost'
                  className='ms-auto'
                  onClick={bringBack}
                >
                  <UndoIcon />
                  Bring back the last one
                </Button>
              )}
            </div>
            {isEmpty && (
              <p className='text-muted-foreground py-16 text-center text-[13px]'>
                {emptyLineOf(showsKept)}
              </p>
            )}
            <div className='grid grid-cols-2 items-start gap-3 @xl:grid-cols-3 @4xl:grid-cols-4'>
              {waitsHere &&
                shotsOf(drawing, 0).map((shot) => (
                  <div
                    key={`waiting-${shot.id}`}
                    aria-hidden='true'
                    className={cn(
                      WELL,
                      'w-full animate-pulse',
                      RATIO_CLASSES[shot.ratio]
                    )}
                  />
                ))}
              {shown.map((shot) => {
                const isOpen = shot.id === openId;
                return (
                  <button
                    key={shot.id}
                    id={tileIdOf(shot.id)}
                    type='button'
                    aria-label={`Open: ${altOf(shot)}`}
                    aria-pressed={isOpen}
                    className={cn(
                      TILE,
                      ENTER,
                      isOpen &&
                        'ring-primary ring-offset-background ring-2 ring-offset-2'
                    )}
                    onClick={() => setOpenId(shot.id)}
                  >
                    <Picture
                      seed={shot.seed}
                      label={altOf(shot)}
                      className={cn('w-full', RATIO_CLASSES[shot.ratio])}
                    />
                    {shot.isKept && (
                      <span
                        aria-hidden='true'
                        className='bg-card absolute top-2 right-2 grid size-6 place-items-center rounded-md [&_svg]:size-3.5'
                      >
                        <BookmarkIcon />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
          {detail && (
            <Detail
              key={detail.id}
              shot={detail}
              isBusy={isDrawing}
              onClose={() => close(detail)}
              onKeep={() => setShots(withKept(shots, detail.id))}
              onVary={() => vary(detail)}
              onReuse={() => reuse(detail)}
              onRemove={() => remove(detail)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

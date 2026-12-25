'use client';

import { useState } from 'react';

import { DownloadIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AvatarArt,
  avatarDataUrl,
  avatarSvg,
  type ArtOptions,
  type ArtShape,
} from '@/registry/ndeko/ui/avatar-art';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Slider } from '@/registry/ndeko/ui/slider';

import { CARD } from './_parts/art-option';

const SEED = 'Wen Zhao';

const FILE_NAME = 'avatar-wen-zhao.svg';

const SIZES = [32, 64, 128, 256, 512];

const LARGEST_SHOWN = 192;

const THUMB_LABELS = ['Size'];

const CHECKER =
  'bg-[conic-gradient(var(--checker)_25%,transparent_0_50%,var(--checker)_0_75%,transparent_0)] [--checker:color-mix(in_oklab,var(--foreground)_5%,transparent)] bg-size-[1rem_1rem]';

const SHAPES: Segment<ArtShape>[] = [
  { value: 'circle', label: 'Circle' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'square', label: 'Square' },
];

function firstOf(value: number | readonly number[]) {
  if (typeof value === 'number') {
    return value;
  }
  return value[0];
}

function weightOf(svg: string) {
  const kilobytes = svg.length / 1000;
  return `${kilobytes.toFixed(1)} kB`;
}

export default function AvatarGenerator05() {
  const [step, setStep] = useState(2);
  const [shape, setShape] = useState<ArtShape>('circle');
  const size = SIZES[step];
  const options: ArtOptions = { seed: SEED, style: 'face', palette: 3, shape };
  const svg = avatarSvg(options, size);
  const shownSize = Math.min(size, LARGEST_SHOWN);
  const isReduced = size > LARGEST_SHOWN;

  return (
    <section
      aria-label='Export the avatar'
      className={cn(CARD, 'flex w-full max-w-md flex-col gap-4 p-4')}
    >
      <div
        className={cn(
          'relative flex h-56 items-center justify-center rounded-lg max-sm:h-64',
          CHECKER
        )}
      >
        <div className='flex' style={{ width: shownSize, height: shownSize }}>
          <AvatarArt
            options={options}
            label={`Avatar of ${SEED}`}
            className='size-full'
          />
        </div>
        {isReduced && (
          <span className='text-muted-foreground absolute right-2.5 bottom-2 text-xs'>
            Shown smaller
          </span>
        )}
      </div>
      <div className='flex flex-col gap-3'>
        <div className='flex items-center justify-between text-[13px]'>
          <span>Size</span>
          <span className='tabular-nums'>
            {size} by {size} px
          </span>
        </div>
        <Slider
          value={[step]}
          max={SIZES.length - 1}
          largeStep={1}
          thumbLabels={THUMB_LABELS}
          onValueChange={(value) => setStep(firstOf(value))}
        />
        <Segments
          label='Shape'
          value={shape}
          segments={SHAPES}
          onValueChange={setShape}
        />
      </div>
      <div className='bg-foreground/[0.03] flex items-start gap-2 rounded-lg p-2.5'>
        <code className='text-muted-foreground line-clamp-3 min-w-0 flex-1 font-mono text-xs break-all'>
          {svg}
        </code>
        <CopyButton text={svg} label='Copy the SVG' />
      </div>
      <div className='flex items-center justify-between gap-3'>
        <span className='text-muted-foreground text-xs tabular-nums'>
          SVG, {weightOf(svg)}
        </span>
        <Button
          nativeButton={false}
          render={
            <a href={avatarDataUrl(options, size)} download={FILE_NAME} />
          }
        >
          <DownloadIcon />
          Download SVG
        </Button>
      </div>
    </section>
  );
}

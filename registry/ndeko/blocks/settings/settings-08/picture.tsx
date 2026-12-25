'use client';

import { ShuffleIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  ART_STYLE_LABELS,
  ART_STYLES,
  AvatarArt,
  FACE_FEATURE_LABELS,
  FACE_FEATURES,
  PALETTES,
} from '@/registry/ndeko/ui/avatar-art';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments } from '@/registry/ndeko/ui/segments';

import {
  artOf,
  changeDraft,
  choiceLabelOf,
  nextChoice,
  shuffle,
  type EditorProps,
} from './model';

const SWATCH =
  'focus-visible:ring-ring/25 cursor-pointer rounded-full p-0.5 outline-none transition-[box-shadow,scale] duration-150 focus-visible:ring-[3px] active:scale-95 motion-reduce:transition-none';

const PART =
  'bg-foreground/[0.04] hover:bg-foreground/[0.07] focus-visible:ring-ring/25 flex min-w-0 cursor-pointer flex-col rounded-lg px-3 py-2 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const STYLE_SEGMENTS = ART_STYLES.map((style) => ({
  value: style,
  label: ART_STYLE_LABELS[style],
}));

function ringOf(isChosen: boolean) {
  if (isChosen) {
    return 'ring-primary ring-2';
  }
  return 'ring-0';
}

export function Picture({ editor, setEditor }: EditorProps) {
  const { draft } = editor;
  const art = artOf(draft);
  const hasFace = draft.style === 'face';

  return (
    <section className='flex flex-col gap-4'>
      <div className='flex items-center gap-4'>
        <AvatarArt
          options={art}
          label='Your picture'
          className='size-20 shrink-0'
        />
        <div className='flex min-w-0 flex-col items-start gap-2'>
          <div>
            <h2 className='text-sm font-medium'>Picture</h2>
            <p className='text-muted-foreground text-xs'>
              Shown next to everything you write.
            </p>
          </div>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={() => setEditor(shuffle)}
          >
            <ShuffleIcon />
            Try another
          </Button>
        </div>
      </div>
      <Segments
        label='Picture style'
        value={draft.style}
        segments={STYLE_SEGMENTS}
        onValueChange={(style) =>
          setEditor((now) => changeDraft(now, { style }))
        }
        className='max-w-full overflow-x-auto'
      />
      <div
        role='group'
        aria-label='Picture colors'
        className='flex flex-wrap gap-1.5'
      >
        {PALETTES.map((palette, index) => (
          <button
            key={palette.name}
            type='button'
            aria-label={`${palette.name} colors`}
            aria-pressed={draft.palette === index}
            onClick={() =>
              setEditor((now) => changeDraft(now, { palette: index }))
            }
            className={cn(SWATCH, ringOf(draft.palette === index))}
          >
            <AvatarArt
              options={{ ...art, palette: index }}
              className='size-9'
            />
          </button>
        ))}
      </div>
      {hasFace && (
        <div className='grid grid-cols-2 gap-2 @lg:grid-cols-3'>
          {FACE_FEATURES.map((feature) => (
            <button
              key={feature}
              type='button'
              onClick={() => setEditor((now) => nextChoice(now, feature))}
              className={PART}
            >
              <span className='text-muted-foreground text-xs'>
                {FACE_FEATURE_LABELS[feature]}
              </span>
              <span className='truncate text-[13px] font-medium'>
                {choiceLabelOf(draft, feature)}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

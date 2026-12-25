'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { Segments } from '@/registry/ndeko/ui/segments';
import { Slider } from '@/registry/ndeko/ui/slider';

import { changeRecipe, COUNTS, type Count, type StudioProps } from './model';
import {
  PALETTES,
  RATIOS,
  STYLES,
  type Ratio,
  type Recipe,
  type Style,
} from './picture';
import { Drawing } from './picture-view';

const CHOICE =
  'focus-visible:ring-ring/25 cursor-pointer rounded-lg p-1 text-start outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const GROUP_TITLE = 'text-[13px] font-medium';

const SAMPLE_SEED = 58;

const RATIO_SEGMENTS = RATIOS.map((ratio) => ({ value: ratio, label: ratio }));

const COUNT_SEGMENTS = COUNTS.map((count) => ({ value: count, label: count }));

function choiceLookOf(isChosen: boolean) {
  if (isChosen) {
    return 'bg-primary/10 text-primary-ink';
  }
  return 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground';
}

function sampleOf(current: Recipe, style: Style) {
  const recipe: Recipe = { ...current, style, ratio: '4:3' };
  return { seed: SAMPLE_SEED, recipe, progress: 100 };
}

function StyleChoices({ studio, setStudio }: StudioProps) {
  const { recipe } = studio;

  return (
    <div role='group' aria-label='Style' className='grid grid-cols-2 gap-1'>
      {STYLES.map((style) => {
        const isChosen = style === recipe.style;
        return (
          <button
            key={style}
            type='button'
            aria-pressed={isChosen}
            onClick={() =>
              setStudio((current) => changeRecipe(current, { style }))
            }
            className={cn(CHOICE, choiceLookOf(isChosen))}
          >
            <Drawing
              picture={sampleOf(recipe, style)}
              className='block w-full rounded-md'
            />
            <span className='block px-1 pt-1 text-xs font-medium'>{style}</span>
          </button>
        );
      })}
    </div>
  );
}

function PaletteChoices({ studio, setStudio }: StudioProps) {
  return (
    <div role='group' aria-label='Palette' className='grid grid-cols-2 gap-1'>
      {PALETTES.map((palette, index) => {
        const isChosen = index === studio.recipe.palette;
        return (
          <button
            key={palette.name}
            type='button'
            aria-pressed={isChosen}
            onClick={() =>
              setStudio((current) => changeRecipe(current, { palette: index }))
            }
            className={cn(
              CHOICE,
              choiceLookOf(isChosen),
              'flex items-center gap-2 px-2 py-1.5'
            )}
          >
            <span
              aria-hidden='true'
              className='flex overflow-hidden rounded-full'
            >
              {palette.colors.map((color) => (
                <span
                  key={color}
                  className='h-4 w-2'
                  style={{ backgroundColor: color }}
                />
              ))}
            </span>
            <span className='truncate text-xs font-medium'>{palette.name}</span>
          </button>
        );
      })}
    </div>
  );
}

export function SettingsPanel({ studio, setStudio }: StudioProps) {
  const { ratio, detail } = studio.recipe;

  function changeRatio(next: Ratio) {
    setStudio((current) => changeRecipe(current, { ratio: next }));
  }

  function changeDetail(next: number | readonly number[]) {
    const [value] = [next].flat();
    setStudio((current) => changeRecipe(current, { detail: value }));
  }

  function changeCount(count: Count) {
    setStudio((current) => ({ ...current, count }));
  }

  return (
    <div className='flex flex-col gap-6 p-4'>
      <section className='flex flex-col gap-2'>
        <h2 className={GROUP_TITLE}>Style</h2>
        <StyleChoices studio={studio} setStudio={setStudio} />
      </section>
      <section className='flex flex-col gap-2'>
        <h2 className={GROUP_TITLE}>Palette</h2>
        <PaletteChoices studio={studio} setStudio={setStudio} />
      </section>
      <section className='flex flex-col gap-2'>
        <h2 className={GROUP_TITLE}>Shape</h2>
        <Segments
          label='Shape'
          value={ratio}
          segments={RATIO_SEGMENTS}
          onValueChange={changeRatio}
          className='w-full'
          itemClassName='flex-1'
        />
      </section>
      <section className='flex flex-col gap-3'>
        <div className='flex justify-between'>
          <h2 className={GROUP_TITLE}>Detail</h2>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {detail} of 9
          </span>
        </div>
        <Slider
          value={detail}
          min={1}
          max={9}
          step={1}
          thumbLabels={['Detail']}
          onValueChange={changeDetail}
        />
      </section>
      <section className='flex flex-col gap-2'>
        <h2 className={GROUP_TITLE}>Pictures</h2>
        <Segments
          label='Pictures'
          value={studio.count}
          segments={COUNT_SEGMENTS}
          onValueChange={changeCount}
          className='w-full'
          itemClassName='flex-1'
        />
      </section>
    </div>
  );
}

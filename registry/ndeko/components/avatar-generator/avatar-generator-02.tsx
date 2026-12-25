'use client';

import { useState } from 'react';

import { DiceIcon, UndoIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AvatarArt,
  FACE_FEATURE_CHOICES,
  FACE_FEATURE_LABELS,
  FACE_FEATURES,
  PALETTES,
  type ArtOptions,
  type FaceFeature,
} from '@/registry/ndeko/ui/avatar-art';
import { Button } from '@/registry/ndeko/ui/button';

import { ArtOption, CARD } from './_parts/art-option';

const SEED = 'builder';

const TAB =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/30 h-7 shrink-0 cursor-pointer rounded-md px-2.5 text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] aria-selected:bg-card aria-selected:text-foreground aria-selected:hairline-ring aria-selected:ring-border';

const GROUND =
  'hairline-ring ring-foreground/10 focus-visible:ring-ring/50 size-6 cursor-pointer rounded-full outline-none transition-[scale] duration-150 active:scale-90 focus-visible:ring-[3px] aria-pressed:ring-2 aria-pressed:ring-foreground/60';

type Face = Record<FaceFeature, number>;

type Look = {
  face: Face;
  palette: number;
};

const FIRST_FACE: Face = {
  skin: 2,
  hair: 1,
  hairColor: 1,
  eyes: 0,
  mouth: 0,
  extra: 1,
};

const FIRST_LOOK: Look = { face: FIRST_FACE, palette: 0 };

function drawnLook(number: number): Look {
  const face = { ...FIRST_FACE };
  FACE_FEATURES.forEach((feature, index) => {
    const count = FACE_FEATURE_CHOICES[feature].length;
    const step = index * 2 + 3;
    face[feature] = (number * step + index) % count;
  });
  return { face, palette: number % PALETTES.length };
}

function artOf(look: Look): ArtOptions {
  return { seed: SEED, style: 'face', ...look };
}

function withChoice(look: Look, feature: FaceFeature, choice: number): Look {
  const face = { ...look.face, [feature]: choice };
  return { ...look, face };
}

function isSameLook(first: Look, second: Look) {
  const hasSameFace = FACE_FEATURES.every(
    (feature) => first.face[feature] === second.face[feature]
  );
  return hasSameFace && first.palette === second.palette;
}

export default function AvatarGenerator02() {
  const [look, setLook] = useState(FIRST_LOOK);
  const [history, setHistory] = useState<Look[]>([]);
  const [feature, setFeature] = useState<FaceFeature>('hair');
  const [number, setNumber] = useState(1);

  function change(next: Look) {
    if (isSameLook(look, next)) {
      return;
    }
    setHistory([...history, look]);
    setLook(next);
  }

  function undo() {
    const before = history.at(-1);
    if (before) {
      setHistory(history.slice(0, -1));
      setLook(before);
    }
  }

  function draw() {
    const next = number + 1;
    setNumber(next);
    change(drawnLook(next));
  }

  return (
    <section
      aria-label='Avatar builder'
      className={cn(
        CARD,
        'grid w-full max-w-2xl gap-1.5 p-1.5 sm:grid-cols-[15rem_1fr]'
      )}
    >
      <div className='bg-foreground/[0.03] flex flex-col items-center gap-5 rounded-lg px-4 py-6'>
        <AvatarArt
          options={artOf(look)}
          label='Your avatar'
          className='size-36'
        />
        <div role='group' aria-label='Background' className='flex gap-2'>
          {PALETTES.map((palette, index) => (
            <button
              key={palette.name}
              type='button'
              aria-pressed={index === look.palette}
              aria-label={palette.name}
              className={GROUND}
              style={{ background: palette.ground }}
              onClick={() => change({ ...look, palette: index })}
            />
          ))}
        </div>
        <div className='mt-auto flex gap-2'>
          <Button variant='outline' onClick={draw}>
            <DiceIcon />
            Surprise me
          </Button>
          <Button
            variant='ghost'
            disabled={history.length === 0}
            onClick={undo}
          >
            <UndoIcon />
            Undo
          </Button>
        </div>
      </div>
      <div className='flex min-w-0 flex-col gap-3 p-2'>
        <div
          role='tablist'
          aria-label='Part of the face'
          className='bg-foreground/[0.04] flex gap-0.5 overflow-x-auto rounded-lg p-0.5'
        >
          {FACE_FEATURES.map((choice) => (
            <button
              key={choice}
              type='button'
              role='tab'
              aria-selected={feature === choice}
              className={TAB}
              onClick={() => setFeature(choice)}
            >
              {FACE_FEATURE_LABELS[choice]}
            </button>
          ))}
        </div>
        <div
          key={feature}
          role='group'
          aria-label={FACE_FEATURE_LABELS[feature]}
          className='grid min-h-56 grid-cols-3 content-start gap-1 transition-opacity duration-150 starting:opacity-0'
        >
          {FACE_FEATURE_CHOICES[feature].map((label, index) => {
            const next = withChoice(look, feature, index);
            return (
              <ArtOption
                key={label}
                options={{ ...artOf(next), shape: 'rounded' }}
                label={label}
                isSelected={look.face[feature] === index}
                onPick={() => change(next)}
                className='size-16'
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

'use client';

import { useId, useState } from 'react';

import { SettingsIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { MediaSeekBar, useMediaPlayer } from '@/registry/ndeko/ui/audio-player';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Switch } from '@/registry/ndeko/ui/switch';
import {
  CaptionsButton,
  VideoCaptions,
  VideoControls,
  VideoPlayer,
  VideoStage,
  type CaptionCue,
} from '@/registry/ndeko/ui/video-player';

import { CARD, ControlRow } from './_parts/control-row';
import { Scene } from './_parts/scene';

type Language = 'en' | 'fr';

type Size = 'small' | 'medium' | 'large';

type Place = 'top' | 'bottom';

const CUES: Record<Language, readonly CaptionCue[]> = {
  en: [
    { start: 0, end: 6_000, text: 'We tied the basket down twice' },
    { start: 7_000, end: 14_000, text: 'Then the valley let go of us' },
    { start: 15_000, end: 22_000, text: 'You can hear dogs from up here' },
    { start: 23_000, end: 31_000, text: 'And bells, if the wind is kind' },
    { start: 32_000, end: 40_000, text: 'Nobody wanted to land' },
  ],
  fr: [
    { start: 0, end: 6_000, text: 'On a attaché la nacelle deux fois' },
    { start: 7_000, end: 14_000, text: 'Puis la vallée nous a laissés partir' },
    { start: 15_000, end: 22_000, text: "D'ici, on entend les chiens" },
    {
      start: 23_000,
      end: 31_000,
      text: 'Et les cloches, si le vent veut bien',
    },
    { start: 32_000, end: 40_000, text: 'Personne ne voulait atterrir' },
  ],
};

const LANGUAGES: readonly Segment<Language>[] = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
];

const SIZES: readonly Segment<Size>[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

const PLACES: readonly Segment<Place>[] = [
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
];

const SIZE_CLASSES: Record<Size, string> = {
  small: 'text-xs sm:text-xs',
  medium: 'text-[13px] sm:text-sm',
  large: 'text-base sm:text-xl',
};

const NO_BACKDROP = 'bg-transparent [text-shadow:0_1px_2px_rgb(0_0_0/0.9)]';

const FIELD = 'flex flex-wrap items-center justify-between gap-2 text-[13px]';

export default function VideoPlayer03() {
  const panelId = useId();
  const switchId = useId();
  const player = useMediaPlayer({ duration: 40_000 });
  const [hasCaptions, setHasCaptions] = useState(true);
  const [isOpen, setIsOpen] = useState(true);
  const [language, setLanguage] = useState<Language>('en');
  const [size, setSize] = useState<Size>('medium');
  const [place, setPlace] = useState<Place>('bottom');
  const [hasBackdrop, setHasBackdrop] = useState(true);

  return (
    <div className={cn(CARD, 'w-full max-w-2xl overflow-hidden')}>
      <VideoPlayer
        player={player}
        label='Over the valley'
        className='rounded-b-none'
      >
        <VideoStage player={player}>
          <Scene kind='balloon' time={player.position} />
        </VideoStage>
        <VideoCaptions
          player={player}
          cues={CUES[language]}
          isShown={hasCaptions}
          className={cn(place === 'top' && 'top-4 bottom-auto')}
          textClassName={cn(SIZE_CLASSES[size], !hasBackdrop && NO_BACKDROP)}
        />
        <VideoControls player={player}>
          <MediaSeekBar player={player} label='Seek in the video' />
          <ControlRow player={player}>
            <CaptionsButton
              isShown={hasCaptions}
              onShownChange={setHasCaptions}
            />
            <Button
              variant='ghost'
              size='icon'
              aria-label='Caption settings'
              aria-expanded={isOpen}
              aria-controls={panelId}
              title='Caption settings'
              onClick={() => setIsOpen(!isOpen)}
            >
              <SettingsIcon />
            </Button>
          </ControlRow>
        </VideoControls>
      </VideoPlayer>
      <Fold open={isOpen} id={panelId}>
        <div className='grid gap-x-6 gap-y-3 p-4 sm:grid-cols-2'>
          <div className={FIELD}>
            Language
            <Segments
              value={language}
              segments={LANGUAGES}
              onValueChange={setLanguage}
              label='Caption language'
            />
          </div>
          <div className={FIELD}>
            Text size
            <Segments
              value={size}
              segments={SIZES}
              onValueChange={setSize}
              label='Caption size'
            />
          </div>
          <div className={FIELD}>
            Position
            <Segments
              value={place}
              segments={PLACES}
              onValueChange={setPlace}
              label='Caption position'
            />
          </div>
          <div className={FIELD}>
            <label htmlFor={switchId}>Dark background</label>
            <Switch
              id={switchId}
              checked={hasBackdrop}
              onCheckedChange={(next) => setHasBackdrop(next)}
            />
          </div>
        </div>
      </Fold>
    </div>
  );
}

'use client';

import { useState } from 'react';

import {
  LayoutIcon,
  PanelRightIcon,
  PictureInPictureIcon,
} from '@/registry/ndeko/lib/icons';
import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  MediaSeekBar,
  PlayButton,
  useMediaPlayer,
  type MediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import { Button } from '@/registry/ndeko/ui/button';
import {
  VideoControls,
  VideoPlayer,
  VideoStage,
} from '@/registry/ndeko/ui/video-player';

import { CARD, ControlRow } from './_parts/control-row';
import { Scene, type SceneKind } from './_parts/scene';

type Layout = 'beside' | 'theatre' | 'corner';

type Clip = {
  title: string;
  maker: string;
  duration: number;
  scene: SceneKind;
};

const FIRST_CLIP: Clip = {
  title: 'Late drive through town',
  maker: 'Field Notes',
  duration: 134_000,
  scene: 'city',
};

const CLIPS: readonly Clip[] = [
  FIRST_CLIP,
  {
    title: 'A morning with the boats',
    maker: 'Field Notes',
    duration: 98_000,
    scene: 'coast',
  },
  {
    title: 'Above the orchards',
    maker: 'Ines Okafor',
    duration: 76_000,
    scene: 'balloon',
  },
];

const BESIDE_GRID = '@2xl:grid-cols-[minmax(0,1fr)_15rem]';

const CORNER_VIDEO =
  'absolute end-3 bottom-3 z-20 w-52 rounded-lg shadow-[0_8px_24px_rgb(0_0_0/0.24)]';

const SEATED_VIDEO = 'rounded-lg';

const AWAY =
  'text-muted-foreground flex h-full flex-col items-center justify-center gap-2 text-[13px]';

const ROW =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.04] flex w-full items-center gap-2.5 rounded-lg p-1.5 text-start transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const CURRENT_ROW = 'bg-primary/10 hover:bg-primary/10';

const THUMB =
  'hairline-ring ring-foreground/10 block aspect-video w-20 shrink-0 overflow-hidden rounded-sm';

function videoClassOf(isCorner: boolean) {
  if (isCorner) {
    return CORNER_VIDEO;
  }
  return SEATED_VIDEO;
}

function theatreLabelOf(isTheatre: boolean) {
  if (isTheatre) {
    return 'Leave theatre view';
  }
  return 'Theatre view';
}

function theatreGlyphOf(isTheatre: boolean) {
  if (isTheatre) {
    return <PanelRightIcon />;
  }
  return <LayoutIcon />;
}

function toggledTheatreOf(isTheatre: boolean): Layout {
  if (isTheatre) {
    return 'beside';
  }
  return 'theatre';
}

type LayoutControlsProps = {
  player: MediaPlayer;
  isTheatre: boolean;
  onLayoutChange: (layout: Layout) => void;
};

function LayoutControls({
  player,
  isTheatre,
  onLayoutChange,
}: LayoutControlsProps) {
  const theatreLabel = theatreLabelOf(isTheatre);

  return (
    <ControlRow player={player}>
      <Button
        variant='ghost'
        size='icon'
        aria-label='Play in the corner'
        title='Play in the corner'
        onClick={() => onLayoutChange('corner')}
      >
        <PictureInPictureIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon'
        className='@max-md:hidden'
        aria-label={theatreLabel}
        title={theatreLabel}
        onClick={() => onLayoutChange(toggledTheatreOf(isTheatre))}
      >
        {theatreGlyphOf(isTheatre)}
      </Button>
    </ControlRow>
  );
}

type ClipRowProps = {
  clip: Clip;
  isCurrent: boolean;
  onPick: () => void;
};

function ClipRow({ clip, isCurrent, onPick }: ClipRowProps) {
  return (
    <button
      type='button'
      className={cn(ROW, isCurrent && CURRENT_ROW)}
      aria-current={isCurrent || undefined}
      onClick={onPick}
    >
      <span className={THUMB}>
        <Scene kind={clip.scene} time={0} />
      </span>
      <span className='min-w-0'>
        <span className='line-clamp-2 text-[13px] font-medium'>
          {clip.title}
        </span>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {formatClock(clip.duration)}
        </span>
      </span>
    </button>
  );
}

export default function VideoPlayer04() {
  const player = useMediaPlayer({ duration: FIRST_CLIP.duration });
  const [clip, setClip] = useState(FIRST_CLIP);
  const [layout, setLayout] = useState<Layout>('beside');
  const isCorner = layout === 'corner';
  const isTheatre = layout === 'theatre';

  function pickClip(next: Clip) {
    setClip(next);
    player.load({ duration: next.duration });
    player.play();
  }

  return (
    <div
      className={cn(
        CARD,
        '@container relative w-full max-w-4xl overflow-hidden p-3'
      )}
    >
      <div className={cn('grid gap-3', !isTheatre && BESIDE_GRID)}>
        <div className='min-w-0'>
          <div className='bg-foreground/[0.04] aspect-video rounded-lg'>
            {isCorner && (
              <div className={AWAY}>
                Playing in the corner
                <Button variant='outline' onClick={() => setLayout('beside')}>
                  Bring the video back
                </Button>
              </div>
            )}
            <VideoPlayer
              player={player}
              label={clip.title}
              className={videoClassOf(isCorner)}
            >
              <VideoStage player={player} showsPlay={!isCorner}>
                <Scene kind={clip.scene} time={player.position} />
              </VideoStage>
              <VideoControls player={player}>
                <MediaSeekBar player={player} label={`Seek in ${clip.title}`} />
                {isCorner && <PlayButton player={player} variant='ghost' />}
                {!isCorner && (
                  <LayoutControls
                    player={player}
                    isTheatre={isTheatre}
                    onLayoutChange={setLayout}
                  />
                )}
              </VideoControls>
            </VideoPlayer>
          </div>
          <h3 className='mt-3 truncate text-sm font-medium'>{clip.title}</h3>
          <p className='text-muted-foreground text-xs'>{clip.maker}</p>
        </div>
        <ol className='flex flex-col gap-1' aria-label='More videos'>
          {CLIPS.map((option) => (
            <li key={option.title}>
              <ClipRow
                clip={option}
                isCurrent={option.title === clip.title}
                onPick={() => pickClip(option)}
              />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

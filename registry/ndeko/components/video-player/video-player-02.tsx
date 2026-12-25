'use client';

import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  MediaSeekBar,
  SpeedButton,
  useMediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import {
  chapterIndexAt,
  type Chapter,
} from '@/registry/ndeko/ui/media-scrubber';
import {
  VideoControls,
  VideoPlayer,
  VideoStage,
} from '@/registry/ndeko/ui/video-player';

import { ControlRow } from './_parts/control-row';
import { Scene, type SceneKind } from './_parts/scene';

type Part = Chapter & {
  scene: SceneKind;
};

const PARTS: readonly Part[] = [
  { start: 0, title: 'Leaving the city', scene: 'city' },
  { start: 42_000, title: 'Along the coast', scene: 'coast' },
  { start: 98_000, title: 'Up with the wind', scene: 'balloon' },
  { start: 146_000, title: 'Reading the map', scene: 'lesson' },
];

const PREVIEW =
  'hairline-ring ring-foreground/20 block aspect-video w-36 overflow-hidden rounded-md';

const CARD_BUTTON =
  'group/part focus-visible:ring-ring/25 hover:bg-foreground/[0.04] flex w-full flex-col gap-2 rounded-lg p-1.5 text-start transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const CURRENT_CARD = 'bg-primary/10 hover:bg-primary/10';

const THUMB =
  'hairline-ring ring-foreground/10 block aspect-video w-full overflow-hidden rounded-sm';

function sceneAt(position: number) {
  const index = chapterIndexAt(PARTS, position);
  return PARTS[index]?.scene ?? 'coast';
}

function previewAt(time: number) {
  return (
    <span className={PREVIEW}>
      <Scene kind={sceneAt(time)} time={time} />
    </span>
  );
}

type PartCardProps = {
  part: Part;
  isCurrent: boolean;
  onPick: () => void;
};

function PartCard({ part, isCurrent, onPick }: PartCardProps) {
  return (
    <button
      type='button'
      className={cn(CARD_BUTTON, isCurrent && CURRENT_CARD)}
      aria-current={isCurrent || undefined}
      onClick={onPick}
    >
      <span className={THUMB}>
        <Scene kind={part.scene} time={part.start} />
      </span>
      <span className='flex min-w-0 items-baseline justify-between gap-2 px-0.5'>
        <span className='truncate text-[13px] font-medium'>{part.title}</span>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {formatClock(part.start)}
        </span>
      </span>
    </button>
  );
}

export default function VideoPlayer02() {
  const player = useMediaPlayer({ duration: 184_000 });
  const { position } = player;
  const current = chapterIndexAt(PARTS, position);

  function jumpTo(start: number) {
    player.seek(start);
    player.play();
  }

  return (
    <div className='@container flex w-full max-w-3xl flex-col gap-3'>
      <VideoPlayer player={player} label='A slow way north'>
        <VideoStage player={player}>
          <Scene kind={sceneAt(position)} time={position} />
        </VideoStage>
        <VideoControls player={player}>
          <MediaSeekBar
            player={player}
            chapters={PARTS}
            preview={previewAt}
            label='Seek in the video'
          />
          <ControlRow player={player}>
            <SpeedButton player={player} />
          </ControlRow>
        </VideoControls>
      </VideoPlayer>
      <ol
        className='grid grid-cols-2 gap-1 @xl:grid-cols-4'
        aria-label='Chapters'
      >
        {PARTS.map((part, index) => (
          <li key={part.title}>
            <PartCard
              part={part}
              isCurrent={index === current}
              onPick={() => jumpTo(part.start)}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}

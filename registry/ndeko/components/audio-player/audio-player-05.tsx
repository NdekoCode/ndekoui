'use client';

import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaClock,
  MediaControls,
  MediaSeekBar,
  PlayButton,
  SkipButton,
  SpeedButton,
  useMediaPlayer,
  type MediaOptions,
} from '@/registry/ndeko/ui/audio-player';
import {
  chapterIndexAt,
  type Chapter,
} from '@/registry/ndeko/ui/media-scrubber';

import { CoverArt } from './_parts/cover-art';
import { CARD } from './_parts/tracks';

const EPISODE: MediaOptions = {
  src: '/audio/three-men-in-a-boat.m4a',
  duration: 1_864_000,
  position: 412_000,
  canBeSilent: true,
};

const CHAPTERS: readonly Chapter[] = [
  { start: 0, title: 'Household duties' },
  { start: 324_000, title: 'The old river hand' },
  { start: 521_800, title: 'Rafts and first boats' },
  { start: 959_400, title: 'The old boatman' },
  { start: 1_126_700, title: 'Punting' },
  { start: 1_514_200, title: 'Sailing with Hector' },
];

const ROW =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.04] flex w-full items-center gap-3 rounded-lg px-2 py-2 text-start text-[13px] transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const CURRENT_ROW =
  'bg-primary/10 text-primary-ink hover:bg-primary/10 font-medium';

function timeLeftOf(position: number, duration: number, speed: number) {
  const left = (duration - position) / speed;
  return `${formatClock(left)} left at ${speed}x`;
}

type ChapterRowProps = {
  chapter: Chapter;
  isCurrent: boolean;
  onPick: () => void;
};

function ChapterRow({ chapter, isCurrent, onPick }: ChapterRowProps) {
  return (
    <button
      type='button'
      className={cn(ROW, isCurrent && CURRENT_ROW)}
      aria-current={isCurrent || undefined}
      onClick={onPick}
    >
      <span className='min-w-0 flex-1 truncate'>{chapter.title}</span>
      <span className='text-xs tabular-nums'>{formatClock(chapter.start)}</span>
    </button>
  );
}

export default function AudioPlayer05() {
  const player = useMediaPlayer(EPISODE);
  const current = chapterIndexAt(CHAPTERS, player.position);
  const timeLeft = timeLeftOf(player.position, player.duration, player.speed);

  function jumpTo(start: number) {
    player.seek(start);
    player.play();
  }

  return (
    <AudioPlayer
      player={player}
      label='Three Men in a Boat, chapter 15'
      className={cn(CARD, 'w-full max-w-md p-4')}
    >
      <MediaControls className='flex flex-col gap-4'>
        <div className='flex items-center gap-3'>
          <CoverArt cover='harbour' className='size-16' />
          <div className='min-w-0'>
            <h3 className='truncate text-sm font-medium'>
              Work, rafts and punts
            </h3>
            <p className='text-muted-foreground truncate text-xs'>
              Three Men in a Boat, chapter 15
            </p>
            <p className='text-muted-foreground mt-1 text-xs tabular-nums'>
              {timeLeft}
            </p>
          </div>
        </div>
        <MediaSeekBar
          player={player}
          chapters={CHAPTERS}
          label='Seek in the episode'
        />
        <div className='flex items-center justify-between gap-2'>
          <MediaClock player={player} />
          <div className='flex items-center gap-1'>
            <SkipButton player={player} distance={-10_000} />
            <PlayButton player={player} />
            <SkipButton player={player} />
          </div>
          <SpeedButton player={player} />
        </div>
        <ol className='flex flex-col gap-0.5' aria-label='Chapters'>
          {CHAPTERS.map((chapter, index) => (
            <li key={chapter.start}>
              <ChapterRow
                chapter={chapter}
                isCurrent={index === current}
                onPick={() => jumpTo(chapter.start)}
              />
            </li>
          ))}
        </ol>
      </MediaControls>
    </AudioPlayer>
  );
}

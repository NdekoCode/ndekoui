import { TRAY_CELL } from '@/app/_site/tray';
import { cn } from '@/registry/ndeko/lib/utils';
import { TimerRing } from '@/registry/ndeko/ui/timer-ring';

import { type Chapter, CHAPTERS, chapterProgressOf } from './replay-script';

function currentOf(isActive: boolean) {
  if (isActive) {
    return 'step';
  }
  return undefined;
}

function numberOf(index: number) {
  const position = index + 1;
  return String(position).padStart(2, '0');
}

type ChapterButtonProps = {
  chapter: Chapter;
  index: number;
  elapsed: number;
  isActive: boolean;
  onSeek: (index: number) => void;
};

function ChapterButton({
  chapter,
  index,
  elapsed,
  isActive,
  onSeek,
}: ChapterButtonProps) {
  const progress = chapterProgressOf(chapter, elapsed);

  function seekToChapter() {
    onSeek(index);
  }

  return (
    <li>
      <button
        type='button'
        aria-current={currentOf(isActive)}
        onClick={seekToChapter}
        className={cn(
          TRAY_CELL,
          'group focus-visible:ring-ring/50 flex size-full p-5 text-left outline-none focus-visible:ring-[3px] max-sm:p-4'
        )}
      >
        <span className='flex flex-col gap-1'>
          <span
            className={cn(
              'flex items-center gap-2 text-sm font-medium transition-colors duration-150',
              !isActive && 'text-muted-foreground group-hover:text-foreground'
            )}
          >
            <TimerRing share={progress} className='text-primary' />
            <span className='text-muted-foreground font-mono text-xs tabular-nums'>
              {numberOf(index)}
            </span>
            {chapter.title}
          </span>
          <span className='text-muted-foreground text-sm text-pretty'>
            {chapter.detail}
          </span>
        </span>
      </button>
    </li>
  );
}

type ChapterBarProps = {
  elapsed: number;
  activeIndex: number;
  onSeek: (index: number) => void;
};

/** The chapters of the replay, as under a video: each fills while it plays and jumps there on a click. */
export function ChapterBar({ elapsed, activeIndex, onSeek }: ChapterBarProps) {
  return (
    <ol
      aria-label='Chapters of the replay'
      className='grid grid-cols-2 gap-1.5 md:grid-cols-4'
    >
      {CHAPTERS.map((chapter, index) => (
        <ChapterButton
          key={chapter.id}
          chapter={chapter}
          index={index}
          elapsed={elapsed}
          isActive={index === activeIndex}
          onSeek={onSeek}
        />
      ))}
    </ol>
  );
}

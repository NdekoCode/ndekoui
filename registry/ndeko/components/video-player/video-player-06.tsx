'use client';

import { useState } from 'react';

import {
  CircleCheckIcon,
  LockIcon,
  PlayIcon,
} from '@/registry/ndeko/lib/icons';
import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  MediaSeekBar,
  SpeedButton,
  useMediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import { Button } from '@/registry/ndeko/ui/button';
import { Progress } from '@/registry/ndeko/ui/progress';
import {
  VideoControls,
  VideoPlayer,
  VideoStage,
} from '@/registry/ndeko/ui/video-player';

import { CARD, ControlRow } from './_parts/control-row';
import { Scene, type SceneKind } from './_parts/scene';

type Lesson = {
  title: string;
  duration: number;
  scene: SceneKind;
};

const LESSONS: readonly Lesson[] = [
  { title: 'What a tide table tells you', duration: 42_000, scene: 'coast' },
  { title: 'Reading heights and hours', duration: 36_000, scene: 'lesson' },
  { title: 'Wind against tide', duration: 51_000, scene: 'balloon' },
  {
    title: 'Entering a harbour at night',
    duration: 47_000,
    scene: 'harbour',
  },
  { title: 'Plan your own crossing', duration: 64_000, scene: 'lesson' },
];

const LAST = LESSONS.length - 1;

const FIRST_OPENED = 1;

const STARTING_PROGRESS: readonly boolean[] = [
  true,
  false,
  false,
  false,
  false,
];

const ROW =
  'focus-visible:ring-ring/25 enabled:hover:bg-foreground/[0.04] flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-start text-[13px] transition-colors duration-150 outline-none focus-visible:ring-[3px] disabled:opacity-50';

const CURRENT_ROW = 'bg-primary/10 enabled:hover:bg-primary/10 font-medium';

type RowState = 'done' | 'open' | 'locked';

const STATE_WORDS: Record<RowState, string> = {
  done: 'Finished',
  open: 'Not finished',
  locked: 'Opens after the other lessons',
};

function isLocked(index: number, done: readonly boolean[]) {
  const isLast = index === LAST;
  const hasDoneRest = done.slice(0, LAST).every(Boolean);
  return isLast && !hasDoneRest;
}

function rowStateOf(index: number, done: readonly boolean[]): RowState {
  if (done[index]) {
    return 'done';
  }
  if (isLocked(index, done)) {
    return 'locked';
  }
  return 'open';
}

function rowGlyphOf(state: RowState) {
  switch (state) {
    case 'done':
      return (
        <CircleCheckIcon className='text-success-foreground size-4 shrink-0' />
      );
    case 'open':
      return <PlayIcon className='text-muted-foreground size-4 shrink-0' />;
    case 'locked':
      return <LockIcon className='text-muted-foreground size-4 shrink-0' />;
  }
}

type LessonRowProps = {
  lesson: Lesson;
  state: RowState;
  isDisabled: boolean;
  isCurrent: boolean;
  onOpen: () => void;
};

function LessonRow({
  lesson,
  state,
  isDisabled,
  isCurrent,
  onOpen,
}: LessonRowProps) {
  return (
    <button
      type='button'
      className={cn(ROW, isCurrent && CURRENT_ROW)}
      disabled={isDisabled}
      aria-current={isCurrent || undefined}
      onClick={onOpen}
    >
      {rowGlyphOf(state)}
      <span className='min-w-0 flex-1 truncate'>{lesson.title}</span>
      <span className='sr-only'>{STATE_WORDS[state]}</span>
      <span className='text-muted-foreground text-xs font-normal tabular-nums'>
        {formatClock(lesson.duration)}
      </span>
    </button>
  );
}

type NextStepProps = {
  // NOTE: the first lesson left to do, or -1 when every lesson is done.
  next: number;
  onOpen: (index: number) => void;
};

function NextStep({ next, onOpen }: NextStepProps) {
  if (next === -1) {
    return (
      <p className='text-success-foreground text-[13px] font-medium'>
        Course finished
      </p>
    );
  }
  return <Button onClick={() => onOpen(next)}>Start the next lesson</Button>;
}

export default function VideoPlayer06() {
  const player = useMediaPlayer({ duration: LESSONS[FIRST_OPENED].duration });
  const [current, setCurrent] = useState(FIRST_OPENED);
  const [done, setDone] = useState(STARTING_PROGRESS);
  const { hasEnded } = player;
  const lesson = LESSONS[current];
  const count = done.filter(Boolean).length;
  const hasJustFinished = hasEnded && !done[current];

  if (hasJustFinished) {
    setDone(done.with(current, true));
  }

  function openLesson(index: number) {
    setCurrent(index);
    player.load({ duration: LESSONS[index].duration });
    player.play();
  }

  return (
    <div className={cn(CARD, '@container w-full max-w-4xl p-3')}>
      <div className='grid gap-4 @2xl:grid-cols-[minmax(0,1fr)_17rem]'>
        <div className='min-w-0'>
          <VideoPlayer
            player={player}
            label={lesson.title}
            className='rounded-lg'
          >
            <VideoStage player={player}>
              <Scene kind={lesson.scene} time={player.position} />
            </VideoStage>
            <VideoControls player={player}>
              <MediaSeekBar player={player} label='Seek in the lesson' />
              <ControlRow player={player}>
                <SpeedButton player={player} />
              </ControlRow>
            </VideoControls>
          </VideoPlayer>
          <div className='flex min-h-12 flex-wrap items-center justify-between gap-2 pt-3'>
            <div className='min-w-0'>
              <h3 className='truncate text-sm font-medium'>{lesson.title}</h3>
              <p className='text-muted-foreground text-xs'>
                {`Lesson ${current + 1} of ${LESSONS.length}`}
              </p>
            </div>
            {hasEnded && (
              <NextStep next={done.indexOf(false)} onOpen={openLesson} />
            )}
          </div>
        </div>
        <div className='flex min-w-0 flex-col gap-3'>
          <div className='flex flex-col gap-2 px-2'>
            <div className='flex items-baseline justify-between'>
              <h4 className='text-sm font-medium'>Tides for beginners</h4>
              <span className='text-muted-foreground text-xs tabular-nums'>
                {`${count} of ${LESSONS.length} finished`}
              </span>
            </div>
            <Progress
              value={count}
              max={LESSONS.length}
              aria-label='Lessons finished'
            />
          </div>
          <ol className='flex flex-col gap-0.5'>
            {LESSONS.map((item, index) => (
              <li key={item.title}>
                <LessonRow
                  lesson={item}
                  state={rowStateOf(index, done)}
                  isDisabled={isLocked(index, done)}
                  isCurrent={index === current}
                  onOpen={() => openLesson(index)}
                />
              </li>
            ))}
          </ol>
          {isLocked(LAST, done) && (
            <p className='text-muted-foreground px-2 text-xs'>
              The last lesson opens once the others are finished
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';

import { useMediaPlayer } from '@/registry/ndeko/ui/audio-player';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { LESSONS } from './data';
import { showVideo } from './dom';
import { Lessons } from './lessons';
import {
  doneCountOf,
  FIRST_COURSE,
  lessonOf,
  nextLessonOf,
  progressIn,
  shareOf,
  withLesson,
  withWatched,
  type Course,
  type Side,
} from './model';
import { Notes } from './notes';
import { Quiz } from './quiz';
import { Theatre } from './theatre';

const SIDES: readonly Segment<Side>[] = [
  { value: 'lessons', label: 'Lessons' },
  { value: 'notes', label: 'Notes' },
];

function mediaOf(course: Course) {
  const { duration } = lessonOf(course);
  const { position } = progressIn(course);
  return { duration, position };
}

const FIRST_MEDIA = mediaOf(FIRST_COURSE);

function previousLessonOf(course: Course) {
  if (course.current === 0) {
    return null;
  }
  return course.current - 1;
}

function lessonOfKey(course: Course, key: string) {
  switch (key) {
    case '[':
      return previousLessonOf(course);
    case ']':
      return nextLessonOf(course);
    default:
      return null;
  }
}

type HeadlineProps = {
  done: number;
};

function Headline({ done }: HeadlineProps) {
  return (
    <header className='flex shrink-0 items-center gap-4 px-4 py-3 @3xl:px-5'>
      <div className='min-w-0 flex-1'>
        <h1 className='truncate text-sm font-semibold'>Paper and thread</h1>
        <p className='text-muted-foreground truncate text-xs'>
          A first book by hand, with Wilma Aster
        </p>
      </div>
      <div className='flex shrink-0 items-center gap-3'>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {done} of {LESSONS.length} done
        </span>
        <div
          aria-hidden='true'
          className='bg-foreground/10 hidden h-1.5 w-32 overflow-hidden rounded-full @lg:block'
        >
          <span
            className='bg-primary block h-full origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none'
            style={shareOf(done)}
          />
        </div>
      </div>
    </header>
  );
}

export default function App18() {
  const [course, setCourse] = useState(FIRST_COURSE);
  const player = useMediaPlayer(FIRST_MEDIA);
  const lesson = lessonOf(course);
  const { current, side, spoken } = course;
  const isNotes = side === 'notes';
  const isNewlyWatched = player.hasEnded && !progressIn(course).isWatched;

  if (isNewlyWatched) {
    setCourse(withWatched);
  }

  function openLesson(next: number) {
    const { position } = player.peek();
    const opened = withLesson(course, next, position);
    setCourse(opened);
    player.load(mediaOf(opened));
    showVideo();
  }

  function actOnKey(event: React.KeyboardEvent) {
    const next = lessonOfKey(course, event.key);
    if (next !== null) {
      openLesson(next);
    }
  }

  function changeSide(next: Side) {
    setCourse((latest) => ({ ...latest, side: next }));
  }

  return (
    <div
      tabIndex={-1}
      onKeyDown={actOnKey}
      className='bg-sidebar text-foreground @container flex h-dvh min-h-[40rem] w-full flex-col overflow-hidden outline-none'
    >
      <Headline done={doneCountOf(course)} />
      <div className='flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pb-4 @4xl:flex-row @4xl:overflow-hidden @4xl:px-5'>
        <main className='flex min-w-0 flex-col gap-4 @4xl:min-h-0 @4xl:flex-1 @4xl:overflow-y-auto'>
          <div
            data-course-video='true'
            className='w-full shrink-0 @4xl:mx-auto @4xl:max-w-[calc(56dvh*16/9)]'
          >
            <Theatre course={course} setCourse={setCourse} player={player} />
          </div>
          <div className='px-1'>
            <p className='text-muted-foreground text-xs tabular-nums'>
              Lesson {current + 1} of {LESSONS.length}
            </p>
            <h2 className='text-lg font-semibold'>{lesson.title}</h2>
            <p className='text-muted-foreground max-w-prose text-[13px]'>
              {lesson.about}
            </p>
          </div>
          <Quiz
            course={course}
            setCourse={setCourse}
            onOpenLesson={openLesson}
          />
        </main>
        <aside
          aria-label='Course'
          className='bg-card hairline-ring ring-border flex shrink-0 flex-col gap-3 rounded-xl p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04)] @4xl:w-80'
        >
          <Segments
            label='Side panel'
            value={side}
            segments={SIDES}
            onValueChange={changeSide}
            className='w-full'
          />
          <div className='min-h-0 flex-1 @4xl:overflow-y-auto'>
            {isNotes && (
              <Notes course={course} setCourse={setCourse} player={player} />
            )}
            {!isNotes && <Lessons course={course} onOpen={openLesson} />}
          </div>
        </aside>
      </div>
      <LiveRegion message={spoken} />
    </div>
  );
}

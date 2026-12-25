'use client';

import {
  CheckIcon,
  ListChecksIcon,
  PlayIcon,
} from '@/registry/ndeko/lib/icons';
import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';

import { LESSONS } from './data';
import { standingOf, type Course, type Lesson, type Standing } from './model';

const ROW =
  'focus-visible:ring-ring/25 flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2.5 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-inset';

const MARK =
  'flex size-7 shrink-0 items-center justify-center rounded-full transition-colors duration-200 [&_svg]:size-3.5';

const MARK_LOOKS: Record<Standing, string> = {
  fresh: 'bg-foreground/5 text-muted-foreground',
  watched: 'bg-warning/10 text-warning-foreground',
  done: 'bg-success/10 text-success-foreground',
};

const STANDING_TEXTS: Record<Standing, string> = {
  fresh: 'Not watched',
  watched: 'Quiz left',
  done: 'Done',
};

const STANDING_ICONS = {
  fresh: PlayIcon,
  watched: ListChecksIcon,
  done: CheckIcon,
};

function rowLookOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'bg-foreground/[0.07]';
  }
  return 'hover:bg-foreground/[0.03]';
}

function currentMarkOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'step';
  }
  return undefined;
}

type LessonRowProps = {
  lesson: Lesson;
  standing: Standing;
  isCurrent: boolean;
  onOpen: () => void;
};

function LessonRow({ lesson, standing, isCurrent, onOpen }: LessonRowProps) {
  const Icon = STANDING_ICONS[standing];

  return (
    <li>
      <button
        type='button'
        aria-current={currentMarkOf(isCurrent)}
        onClick={onOpen}
        className={cn(ROW, rowLookOf(isCurrent))}
      >
        <span aria-hidden='true' className={cn(MARK, MARK_LOOKS[standing])}>
          <Icon />
        </span>
        <span className='min-w-0 flex-1'>
          <span className='block truncate text-[13px] font-medium'>
            {lesson.title}
          </span>
          <span className='text-muted-foreground block text-xs'>
            {STANDING_TEXTS[standing]}
          </span>
        </span>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {formatClock(lesson.duration)}
        </span>
      </button>
    </li>
  );
}

type LessonsProps = {
  course: Course;
  onOpen: (lesson: number) => void;
};

export function Lessons({ course, onOpen }: LessonsProps) {
  return (
    <ol aria-label='Lessons' className='flex flex-col gap-px'>
      {LESSONS.map((lesson, index) => (
        <LessonRow
          key={lesson.title}
          lesson={lesson}
          standing={standingOf(course, index)}
          isCurrent={course.current === index}
          onOpen={() => onOpen(index)}
        />
      ))}
    </ol>
  );
}

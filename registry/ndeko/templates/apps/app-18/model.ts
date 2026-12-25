import type { CSSProperties, Dispatch, SetStateAction } from 'react';

import { formatClock } from '@/registry/ndeko/lib/media-clock';
import type { MediaPlayer } from '@/registry/ndeko/ui/audio-player';

import { FIRST_NOTES, LESSONS } from './data';

export type SceneKind = 'fold' | 'pierce' | 'stitch' | 'press';

export type Question = {
  text: string;
  choices: readonly string[];
  right: number;
  why: string;
};

export type Lesson = {
  title: string;
  about: string;
  scene: SceneKind;
  duration: number;
  lines: readonly string[];
  questions: readonly Question[];
};

export type Standing = 'fresh' | 'watched' | 'done';

export type Note = {
  id: number;
  lesson: number;
  at: number;
  text: string;
};

type Answer = number | null;

type Progress = {
  position: number;
  isWatched: boolean;
  answers: readonly Answer[];
  isChecked: boolean;
};

export type Side = 'lessons' | 'notes';

export type Course = {
  current: number;
  progress: readonly Progress[];
  notes: readonly Note[];
  nextNote: number;
  draft: string;
  side: Side;
  hasCaptions: boolean;
  spoken: string;
};

export type CourseProps = {
  course: Course;
  setCourse: Dispatch<SetStateAction<Course>>;
  player: MediaPlayer;
};

const NO_ANSWERS: readonly Answer[] = [null, null];

const UNTOUCHED: Progress = {
  position: 0,
  isWatched: false,
  answers: NO_ANSWERS,
  isChecked: false,
};

function finishedWith(answers: readonly number[]): Progress {
  return { position: 0, isWatched: true, answers, isChecked: true };
}

export const FIRST_COURSE: Course = {
  current: 2,
  progress: [
    finishedWith([1, 0]),
    finishedWith([2, 0]),
    { ...UNTOUCHED, position: 16_000 },
    UNTOUCHED,
    UNTOUCHED,
    UNTOUCHED,
  ],
  notes: FIRST_NOTES,
  nextNote: 4,
  draft: '',
  side: 'lessons',
  hasCaptions: true,
  spoken: '',
};

export function lessonOf(course: Course) {
  return LESSONS[course.current];
}

export function progressIn(course: Course) {
  return course.progress[course.current];
}

function withProgress(
  course: Course,
  lesson: number,
  changes: Partial<Progress>
): Course {
  const progress = course.progress.map((candidate, index) => {
    if (index === lesson) {
      return { ...candidate, ...changes };
    }
    return candidate;
  });
  return { ...course, progress };
}

export function withLesson(
  course: Course,
  lesson: number,
  leftAt: number
): Course {
  const left = withProgress(course, course.current, { position: leftAt });
  const opened = {
    ...left,
    current: lesson,
    draft: '',
    spoken: `Lesson ${lesson + 1}, ${LESSONS[lesson].title}`,
  };
  if (left.progress[lesson].isWatched) {
    return withProgress(opened, lesson, { position: 0 });
  }
  return opened;
}

export function nextLessonOf(course: Course) {
  const next = course.current + 1;
  if (next < LESSONS.length) {
    return next;
  }
  return null;
}

export function withWatched(course: Course): Course {
  const watched = withProgress(course, course.current, { isWatched: true });
  return { ...watched, spoken: 'Lesson watched, the quiz is next' };
}

export function withAnswer(
  course: Course,
  question: number,
  choice: number
): Course {
  const { answers } = progressIn(course);
  return withProgress(course, course.current, {
    answers: answers.with(question, choice),
  });
}

export function canCheck(course: Course) {
  const { answers } = progressIn(course);
  return answers.every((answer) => answer !== null);
}

export function scoreOf(course: Course, lesson: number) {
  const { answers } = course.progress[lesson];
  const { questions } = LESSONS[lesson];
  const right = questions.filter(
    (question, index) => question.right === answers[index]
  );
  return right.length;
}

export function hasPassed(course: Course, lesson: number) {
  const { questions } = LESSONS[lesson];
  return scoreOf(course, lesson) === questions.length;
}

export function resultOf(score: number) {
  switch (score) {
    case 0:
      return 'None right yet, watch it once more';
    case 1:
      return '1 of 2 right, one more try';
    default:
      return 'Both right, lesson done';
  }
}

export function withCheck(course: Course): Course {
  if (!canCheck(course)) {
    return course;
  }
  const score = scoreOf(course, course.current);
  const checked = withProgress(course, course.current, { isChecked: true });
  return { ...checked, spoken: resultOf(score) };
}

export function withRetry(course: Course): Course {
  const emptied = withProgress(course, course.current, {
    isChecked: false,
    answers: NO_ANSWERS,
  });
  return { ...emptied, spoken: 'The quiz is empty again' };
}

export function standingOf(course: Course, lesson: number): Standing {
  const { isWatched, isChecked } = course.progress[lesson];
  if (!isWatched) {
    return 'fresh';
  }
  if (isChecked && hasPassed(course, lesson)) {
    return 'done';
  }
  return 'watched';
}

export function doneCountOf(course: Course) {
  const done = LESSONS.filter(
    (_, lesson) => standingOf(course, lesson) === 'done'
  );
  return done.length;
}

export function shownNotesOf(course: Course) {
  const own = course.notes.filter((note) => note.lesson === course.current);
  return own.sort((first, second) => first.at - second.at);
}

export function withNote(course: Course, at: number): Course {
  const text = course.draft.trim();
  if (text === '') {
    return course;
  }
  const note = { id: course.nextNote, lesson: course.current, at, text };
  return {
    ...course,
    notes: [...course.notes, note],
    nextNote: course.nextNote + 1,
    draft: '',
    spoken: `Note kept at ${formatClock(at)}`,
  };
}

export function withoutNote(course: Course, id: number): Course {
  const notes = course.notes.filter((note) => note.id !== id);
  return { ...course, notes, spoken: 'Note deleted' };
}

export function shareOf(done: number): CSSProperties {
  const share = done / LESSONS.length;
  return { transform: `scaleX(${share.toFixed(3)})` };
}

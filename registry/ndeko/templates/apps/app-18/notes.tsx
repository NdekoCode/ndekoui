'use client';

import { PlusIcon, TrashIcon } from '@/registry/ndeko/lib/icons';
import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import {
  shownNotesOf,
  withNote,
  withoutNote,
  type CourseProps,
  type Note,
} from './model';

const STAMP =
  'text-primary-ink hover:bg-primary/10 focus-visible:ring-ring/25 h-6 shrink-0 cursor-pointer rounded-md px-1.5 text-xs font-medium tabular-nums outline-none transition-colors duration-150 focus-visible:ring-[3px]';

type NoteRowProps = {
  note: Note;
  onSeek: () => void;
  onDelete: () => void;
};

function NoteRow({ note, onSeek, onDelete }: NoteRowProps) {
  const clock = formatClock(note.at);

  return (
    <li className='group flex items-start gap-2 rounded-lg p-2 transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0'>
      <button
        type='button'
        aria-label={`Go to ${clock}`}
        className={STAMP}
        onClick={onSeek}
      >
        {clock}
      </button>
      <p className='min-w-0 flex-1 pt-0.5 text-[13px] wrap-anywhere'>
        {note.text}
      </p>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={`Delete the note at ${clock}`}
        onClick={onDelete}
      >
        <TrashIcon />
      </Button>
    </li>
  );
}

function keepKeys(event: React.KeyboardEvent) {
  event.stopPropagation();
}

export function Notes({ course, setCourse, player }: CourseProps) {
  const { draft } = course;
  const notes = shownNotesOf(course);
  const isBlank = draft.trim() === '';
  const isEmpty = notes.length === 0;

  function add(event: React.FormEvent) {
    event.preventDefault();
    const { position } = player.peek();
    setCourse((current) => withNote(current, position));
  }

  function changeDraft(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const { value } = event.target;
    setCourse((current) => ({ ...current, draft: value }));
  }

  function drop(id: number) {
    setCourse((current) => withoutNote(current, id));
  }

  return (
    <div className='flex flex-col gap-3'>
      <form
        onSubmit={add}
        onKeyDown={keepKeys}
        className='flex flex-col gap-2 px-1'
      >
        <Textarea
          aria-label='Your note'
          placeholder='What do you want to remember'
          rows={2}
          value={draft}
          onChange={changeDraft}
        />
        <Button
          type='submit'
          variant='outline'
          size='sm'
          disabled={isBlank}
          className='self-end'
        >
          <PlusIcon />
          <span className='tabular-nums'>
            Add at {formatClock(player.position)}
          </span>
        </Button>
      </form>
      {isEmpty && (
        <EmptyState
          title='No note on this lesson'
          description='A note keeps the moment you wrote it.'
        />
      )}
      <ul aria-label='Notes of this lesson' className='flex flex-col'>
        {notes.map((note) => (
          <NoteRow
            key={note.id}
            note={note}
            onSeek={() => player.seek(note.at)}
            onDelete={() => drop(note.id)}
          />
        ))}
      </ul>
    </div>
  );
}

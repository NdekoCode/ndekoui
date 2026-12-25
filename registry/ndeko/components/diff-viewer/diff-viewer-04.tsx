'use client';

import { useId, useState } from 'react';

import {
  CheckIcon,
  MessageSquareIcon,
  PlusIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { focusOn } from '@/registry/ndeko/ui/page-moves';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { linesBetween } from './_parts/diff';
import {
  CARD,
  CODE,
  Counts,
  HEAD,
  Mark,
  NUMBER,
  ROW_CLASS,
} from './_parts/looks';

const FILES = [
  {
    path: 'src/plan.rs',
    lines: linesBetween(
      'pub struct Plan {\n    pub days: u8,\n}',
      'pub struct Plan {\n    pub days: u8,\n    pub discount: u8,\n}\n\nimpl Plan {\n    pub fn is_weekly(&self) -> bool {\n        self.days == 7\n    }\n}'
    ),
  },
  {
    path: 'src/van.rs',
    lines: linesBetween(
      'pub const SEATS: usize = 2;\n\npub fn fits(loaves: usize) -> bool {\n    loaves < 60\n}',
      'pub const SEATS: usize = 2;\n\npub const LOAVES: usize = 60;\n\npub fn fits(loaves: usize) -> bool {\n    loaves <= LOAVES\n}'
    ),
  },
  {
    path: 'docs/oven.md',
    lines: linesBetween(
      'Heat the oven for one hour.\nSet it to 240 degrees.\nWait for the bell.',
      'Heat the oven for one hour.\nSet it to 230 degrees.'
    ),
  },
];

const ITEM =
  'hover:bg-foreground/[0.04] focus-visible:ring-ring/40 aria-[current=true]:bg-foreground/[0.07] flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-2 text-left font-mono text-xs outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const ADD_NOTE =
  'bg-primary text-primary-foreground focus-visible:ring-ring/50 absolute left-1 top-0.5 flex size-5 cursor-pointer items-center justify-center rounded-sm opacity-0 outline-none transition-opacity duration-150 group-hover/line:opacity-100 focus-visible:opacity-100 focus-visible:ring-[3px] pointer-coarse:opacity-60 [&_svg]:size-3.5';

const NOTE =
  'bg-background hairline-ring ring-border m-2 flex max-w-md gap-3 rounded-lg p-3 font-sans transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-opacity';

type Note = {
  id: number;
  file: number;
  line: number;
  author: string;
  text: string;
  isSolved: boolean;
};

const FIRST_NOTE: Note = {
  id: 0,
  file: 1,
  line: 6,
  author: 'Suri Okafor',
  text: 'Sixty exactly fits now. Did we measure it with the new crates?',
  isSolved: false,
};

function solveTextOf(isSolved: boolean) {
  if (isSolved) {
    return 'Open again';
  }
  return 'Solved';
}

function noteTextClassOf(isSolved: boolean) {
  if (isSolved) {
    return 'text-muted-foreground text-[13px] line-through text-pretty wrap-break-word';
  }
  return 'text-[13px] text-pretty wrap-break-word';
}

type NoteViewProps = {
  note: Note;
  onToggle: () => void;
};

function NoteView({ note, onToggle }: NoteViewProps) {
  return (
    <div className={NOTE}>
      <Avatar seed={note.author} className='size-6 shrink-0' />
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <div className='flex h-6 items-center justify-between gap-2'>
          <span className='truncate text-xs font-medium'>{note.author}</span>
          <Button variant='ghost' size='sm' onClick={onToggle}>
            {solveTextOf(note.isSolved)}
          </Button>
        </div>
        <p className={noteTextClassOf(note.isSolved)}>{note.text}</p>
      </div>
    </div>
  );
}

type NoteFormProps = {
  fieldId: string;
  onPost: (text: string) => void;
  onCancel: () => void;
};

function NoteForm({ fieldId, onPost, onCancel }: NoteFormProps) {
  const [draft, setDraft] = useState('');
  const text = draft.trim();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (text !== '') {
      onPost(text);
    }
  }

  function pressKey(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onCancel();
    }
  }

  return (
    <form
      className={cn(NOTE, 'flex-col')}
      onSubmit={submit}
      onKeyDown={pressKey}
    >
      <Textarea
        id={fieldId}
        aria-label='Your comment'
        placeholder='Your comment'
        className='min-h-16'
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      <div className='flex gap-1.5'>
        <Button type='submit' size='sm' disabled={text === ''}>
          Comment
        </Button>
        <Button type='button' variant='ghost' size='sm' onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

type FileRowProps = {
  path: string;
  isCurrent: boolean;
  isSeen: boolean;
  openNotes: number;
  onToggleSeen: () => void;
  onOpen: () => void;
};

function FileRow({
  path,
  isCurrent,
  isSeen,
  openNotes,
  onToggleSeen,
  onOpen,
}: FileRowProps) {
  return (
    <li className='flex items-center gap-2 pl-2'>
      <Checkbox
        aria-label={`Read ${path}`}
        checked={isSeen}
        onCheckedChange={onToggleSeen}
      />
      <button
        type='button'
        aria-current={isCurrent || undefined}
        className={ITEM}
        onClick={onOpen}
      >
        <span className='min-w-0 flex-1 truncate'>{path}</span>
        {openNotes > 0 && (
          <span className='text-primary-ink flex items-center gap-1 font-sans tabular-nums [&_svg]:size-3.5'>
            <MessageSquareIcon />
            {openNotes}
          </span>
        )}
      </button>
    </li>
  );
}

export default function DiffViewer04() {
  const baseId = useId();
  const fieldId = `${baseId}-note`;
  const [file, setFile] = useState(1);
  const [seen, setSeen] = useState([0]);
  const [notes, setNotes] = useState([FIRST_NOTE]);
  const [writing, setWriting] = useState<number | null>(null);
  const { path, lines } = FILES[file];

  function lineIdOf(line: number) {
    return `${baseId}-line-${line}`;
  }

  function open(next: number) {
    setFile(next);
    setWriting(null);
  }

  function toggleSeen(index: number) {
    if (seen.includes(index)) {
      setSeen(seen.filter((kept) => kept !== index));
      return;
    }
    setSeen([...seen, index]);
  }

  function finishFile() {
    if (!seen.includes(file)) {
      setSeen([...seen, file]);
    }
    open((file + 1) % FILES.length);
  }

  function startWriting(line: number) {
    setWriting(line);
    focusOn(fieldId);
  }

  function stopWriting(line: number) {
    setWriting(null);
    focusOn(lineIdOf(line));
  }

  function post(line: number, text: string) {
    const note: Note = {
      id: notes.length,
      file,
      line,
      author: 'Ines Varga',
      text,
      isSolved: false,
    };
    setNotes([...notes, note]);
    stopWriting(line);
  }

  function toggleSolved(note: Note) {
    setNotes(notes.with(note.id, { ...note, isSolved: !note.isSolved }));
  }

  function notesOn(line: number) {
    return notes.filter((note) => note.file === file && note.line === line);
  }

  function openNotesIn(index: number) {
    const open = notes.filter((note) => note.file === index && !note.isSolved);
    return open.length;
  }

  return (
    <section
      aria-label='Files to read'
      className={cn(CARD, 'max-w-4xl md:min-h-96 md:flex-row')}
    >
      <aside className='hairline-b border-border md:hairline-r flex flex-col gap-2 p-2 md:w-60 md:shrink-0 md:border-b-0'>
        <p
          role='status'
          className='text-muted-foreground px-2 pt-1 text-xs tabular-nums'
        >
          {`${seen.length} of ${FILES.length} files read`}
        </p>
        <ul aria-label='Files' className='flex flex-col gap-0.5'>
          {FILES.map((shown, index) => (
            <FileRow
              key={shown.path}
              path={shown.path}
              isCurrent={index === file}
              isSeen={seen.includes(index)}
              openNotes={openNotesIn(index)}
              onToggleSeen={() => toggleSeen(index)}
              onOpen={() => open(index)}
            />
          ))}
        </ul>
      </aside>
      <div
        key={path}
        className='flex min-w-0 flex-1 flex-col transition-opacity duration-200 starting:opacity-0'
      >
        <header className={HEAD}>
          <h3 className='min-w-0 truncate font-mono text-xs font-medium'>
            {path}
          </h3>
          <Counts lines={lines} />
          <Button
            variant='outline'
            size='sm'
            className='ml-auto'
            onClick={finishFile}
          >
            <CheckIcon />
            Read, next file
          </Button>
        </header>
        <div className={cn(CODE, 'py-2')}>
          {lines.map((line) => (
            <div key={line.index}>
              <div
                className={cn('group/line relative flex', ROW_CLASS[line.kind])}
              >
                <button
                  type='button'
                  id={lineIdOf(line.index)}
                  aria-label={`Comment on line ${line.index + 1}`}
                  className={ADD_NOTE}
                  onClick={() => startWriting(line.index)}
                >
                  <PlusIcon />
                </button>
                <span className={cn(NUMBER, 'w-14')}>
                  {line.newNumber ?? line.oldNumber}
                </span>
                <Mark kind={line.kind} />
                <code className='min-w-0 flex-1 pr-4 wrap-anywhere whitespace-pre-wrap'>
                  {line.text}
                </code>
              </div>
              {notesOn(line.index).map((note) => (
                <NoteView
                  key={note.id}
                  note={note}
                  onToggle={() => toggleSolved(note)}
                />
              ))}
              {writing === line.index && (
                <NoteForm
                  fieldId={fieldId}
                  onPost={(text) => post(line.index, text)}
                  onCancel={() => stopWriting(line.index)}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

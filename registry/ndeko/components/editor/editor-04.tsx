'use client';

import { useState } from 'react';

import {
  CheckIcon,
  FileTextIcon,
  RotateCcwIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { CodeBlockCode } from '@/registry/ndeko/ui/chat-code-block';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';

import { CARD } from './_parts/surface';
import {
  lineStartOf,
  rangeOf,
  type TextEdit,
  type TextRange,
} from './_parts/text-edit';
import { usePlacedRange } from './_parts/use-placed-range';

const INDENT = '  ';

const LEADING_SPACES = /^ */;

const OPENS_BLOCK = /[{[(]\s*$/;

const CODE_TEXT = 'font-mono text-[13px] leading-6 whitespace-pre';

const DRAWN =
  'pointer-events-none min-h-72 overflow-visible [&_pre]:py-3 [&_pre]:pr-4 [&_pre]:pl-3';

const FIELD =
  'caret-foreground selection:bg-primary/25 absolute inset-0 size-full resize-none overflow-hidden bg-transparent py-3 pr-4 pl-3 text-transparent outline-none';

const FILE_TAB =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/25 flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] aria-selected:bg-card aria-selected:text-foreground aria-selected:hairline-ring aria-selected:ring-border [&_svg]:size-3.5';

const LINE =
  'text-muted-foreground/60 block px-3 text-right data-current:text-foreground';

const FILES = [
  {
    name: 'rota.ts',
    language: 'ts',
    code: `type Shift = { day: string; crew: string[] };

export function crewOf(shifts: Shift[], day: string) {
  const shift = shifts.find((item) => item.day === day);
  if (!shift) {
    return [];
  }
  return shift.crew;
}

// Two people water, whoever is first opens the gate
export const smallestCrew = 2;
`,
  },
  {
    name: 'plots.rs',
    language: 'rust',
    code: `pub struct Plot {
    pub name: String,
    pub rows: u32,
}

impl Plot {
    pub fn seeds(&self, per_row: u32) -> u32 {
        self.rows * per_row
    }
}
`,
  },
  {
    name: 'garden.json',
    language: 'json',
    code: `{
  "name": "Linden garden",
  "plots": 12,
  "open": true,
  "watering": ["Tuesday", "Saturday"]
}
`,
  },
];

type Draft = {
  text: string;
  saved: string;
};

const FIRST_DRAFTS: readonly Draft[] = FILES.map(({ code }) => ({
  text: code,
  saved: code,
}));

function isChanged(draft: Draft) {
  return draft.text !== draft.saved;
}

function inserted(
  text: string,
  { start, end }: TextRange,
  added: string
): TextEdit {
  const head = text.slice(0, start);
  const tail = text.slice(end);
  const caret = start + added.length;
  return { text: `${head}${added}${tail}`, start: caret, end: caret };
}

function withNewLine(text: string, range: TextRange) {
  const lineStart = lineStartOf(text, range.start);
  const line = text.slice(lineStart, range.start);
  const indent = line.match(LEADING_SPACES)?.[0] ?? '';
  if (OPENS_BLOCK.test(line)) {
    return inserted(text, range, `\n${indent}${INDENT}`);
  }
  return inserted(text, range, `\n${indent}`);
}

function outdented(text: string, { start }: TextRange): TextEdit {
  const lineStart = lineStartOf(text, start);
  const head = text.slice(0, lineStart);
  const line = text.slice(lineStart);
  if (!line.startsWith(INDENT)) {
    return { text, start, end: start };
  }
  const caret = Math.max(lineStart, start - INDENT.length);
  const rest = line.slice(INDENT.length);
  return { text: `${head}${rest}`, start: caret, end: caret };
}

export default function Editor04() {
  const [drafts, setDrafts] = useState(FIRST_DRAFTS);
  const [active, setActive] = useState(0);
  const [caret, setCaret] = useState(0);
  const [range, setRange] = useState<TextRange | null>(null);
  const field = usePlacedRange(range);
  const file = FILES[active];
  const draft = drafts[active];
  const lines = draft.text.split('\n');
  const linesToCaret = draft.text.slice(0, caret).split('\n');
  const currentLine = linesToCaret.length;
  const column = linesToCaret[currentLine - 1].length + 1;

  function patchDraft(patch: Partial<Draft>) {
    setDrafts(drafts.with(active, { ...draft, ...patch }));
  }

  function save() {
    patchDraft({ saved: draft.text });
  }

  function openFile(index: number) {
    setActive(index);
    setCaret(0);
  }

  function readCaret(event: React.SyntheticEvent<HTMLTextAreaElement>) {
    setCaret(event.currentTarget.selectionStart);
  }

  function applyEdit({ text, start, end }: TextEdit) {
    patchDraft({ text });
    setCaret(start);
    setRange({ start, end });
  }

  function editOf(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    const selected = rangeOf(event.currentTarget);
    const hasCommand = event.ctrlKey || event.metaKey;
    if (event.key === 'Tab' && event.shiftKey) {
      return outdented(draft.text, selected);
    }
    if (event.key === 'Tab') {
      return inserted(draft.text, selected, INDENT);
    }
    if (event.key === 'Enter' && !hasCommand) {
      return withNewLine(draft.text, selected);
    }
    return null;
  }

  function pressKey(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    const hasCommand = event.ctrlKey || event.metaKey;
    const isSave = hasCommand && event.key.toLowerCase() === 's';
    if (isSave) {
      event.preventDefault();
      save();
      return;
    }
    const edit = editOf(event);
    if (edit) {
      event.preventDefault();
      applyEdit(edit);
    }
  }

  return (
    <section
      aria-label='Code editor'
      className={cn(CARD, 'w-full max-w-2xl overflow-hidden')}
    >
      <header className='bg-foreground/[0.03] flex items-center gap-1 p-1.5'>
        <div
          role='tablist'
          aria-label='Open files'
          className='flex min-w-0 flex-1 gap-1 overflow-x-auto p-px'
        >
          {FILES.map(({ name }, index) => (
            <button
              key={name}
              type='button'
              role='tab'
              aria-selected={index === active}
              className={FILE_TAB}
              onClick={() => openFile(index)}
            >
              <FileTextIcon />
              {name}
              {isChanged(drafts[index]) && (
                <span
                  className='bg-primary size-1.5 rounded-full'
                  role='img'
                  aria-label='Not saved'
                />
              )}
            </button>
          ))}
        </div>
        <CopyButton text={draft.text} label='Copy the file' />
      </header>
      <div className='flex max-h-96 overflow-auto'>
        <div
          aria-hidden='true'
          className={cn(
            'bg-card sticky left-0 z-10 shrink-0 py-3 tabular-nums select-none',
            CODE_TEXT
          )}
        >
          {lines.map((_, index) => {
            const line = index + 1;
            const isCurrent = line === currentLine;
            return (
              <span
                key={line}
                className={LINE}
                data-current={isCurrent || undefined}
              >
                {line}
              </span>
            );
          })}
        </div>
        <div key={file.name} className='relative min-w-max flex-1'>
          {/* NOTE: the last space gives an empty last line its height, so the field over it is not cut. */}
          <CodeBlockCode
            inert
            aria-hidden='true'
            className={cn(CODE_TEXT, DRAWN)}
            code={`${draft.text} `}
            language={file.language}
          />
          <textarea
            ref={field}
            className={cn(FIELD, CODE_TEXT)}
            aria-label={`Code of ${file.name}`}
            wrap='off'
            spellCheck={false}
            autoCapitalize='off'
            value={draft.text}
            onChange={(event) => {
              patchDraft({ text: event.target.value });
              readCaret(event);
            }}
            onKeyDown={pressKey}
            onKeyUp={readCaret}
            onClick={readCaret}
          />
        </div>
      </div>
      <footer className='text-muted-foreground flex min-h-10 items-center gap-2 px-3 text-xs tabular-nums'>
        <span>
          Line {currentLine}, column {column}
        </span>
        <span className='max-sm:hidden'>
          Tab indents, press Shift Tab to go back
        </span>
        {isChanged(draft) && (
          <div className='ml-auto flex gap-1.5'>
            <Button
              variant='ghost'
              size='sm'
              onClick={() => patchDraft({ text: draft.saved })}
            >
              <RotateCcwIcon />
              Revert
            </Button>
            <Button size='sm' onClick={save}>
              <CheckIcon />
              Save
            </Button>
          </div>
        )}
        {!isChanged(draft) && (
          <span className='ml-auto' role='status'>
            Saved
          </span>
        )}
      </footer>
    </section>
  );
}

'use client';

import { useState } from 'react';

import {
  BoldIcon,
  CodeIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  QuoteIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf, wordsOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Markdown } from '@/registry/ndeko/ui/chat-markdown';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { CARD } from './_parts/surface';
import {
  BOLD,
  CODE,
  ITALIC,
  lineStartOf,
  rangeOf,
  toggleMark,
  type TextEdit,
  type TextRange,
} from './_parts/text-edit';
import { usePlacedRange } from './_parts/use-placed-range';

const FIRST_TEXT = `## Release 2.4

The importer now reads **three formats** and keeps the order of your columns.

- Dates follow the language of the workspace
- Empty rows are skipped, and counted in the report
- \`--dry-run\` shows the result before writing

> Nothing changes for files you already imported.

1. Update the command line
2. Run the import once more
`;

const SOURCE =
  'bg-transparent block min-h-80 w-full resize-none p-4 font-mono text-[13px] leading-6 outline-none placeholder:text-muted-foreground';

const PANES =
  'grid data-[view=split]:md:grid-cols-2 data-[view=split]:md:divide-x divide-foreground/10';

const SOURCE_PANE = 'group-data-[view=preview]/editor:hidden min-w-0';

const PREVIEW_PANE =
  'group-data-[view=write]/editor:hidden group-data-[view=split]/editor:max-md:border-t border-foreground/10 min-h-80 min-w-0 p-4';

const ADDRESS = 'https://';

const HAS_LETTER = /[\p{L}\p{N}]/u;

type View = 'write' | 'split' | 'preview';

const VIEWS: readonly Segment<View>[] = [
  { value: 'write', label: 'Write' },
  { value: 'split', label: 'Split' },
  { value: 'preview', label: 'Preview' },
];

type Tool = {
  label: string;
  icon: typeof BoldIcon;
  shortcut?: string;
  apply: (text: string, range: TextRange) => TextEdit;
};

const TOOLS: readonly Tool[] = [
  {
    label: 'Bold',
    icon: BoldIcon,
    shortcut: 'b',
    apply: (text, range) => toggleMark(text, range, BOLD),
  },
  {
    label: 'Italic',
    icon: ItalicIcon,
    shortcut: 'i',
    apply: (text, range) => toggleMark(text, range, ITALIC),
  },
  {
    label: 'Code',
    icon: CodeIcon,
    shortcut: 'e',
    apply: (text, range) => toggleMark(text, range, CODE),
  },
  { label: 'Link', icon: LinkIcon, shortcut: 'k', apply: withLink },
  {
    label: 'List',
    icon: ListIcon,
    apply: (text, range) => withLinePrefix(text, range, '- '),
  },
  {
    label: 'Quote',
    icon: QuoteIcon,
    apply: (text, range) => withLinePrefix(text, range, '> '),
  },
];

function withLink(text: string, { start, end }: TextRange): TextEdit {
  const head = text.slice(0, start);
  const label = text.slice(start, end);
  const tail = text.slice(end);
  const addressStart = end + '[]('.length;
  return {
    text: `${head}[${label}](${ADDRESS})${tail}`,
    start: addressStart,
    end: addressStart + ADDRESS.length,
  };
}

function withLinePrefix(
  text: string,
  { start, end }: TextRange,
  prefix: string
): TextEdit {
  const lineStart = lineStartOf(text, start);
  const head = text.slice(0, lineStart);
  const line = text.slice(lineStart);
  const size = prefix.length;
  if (line.startsWith(prefix)) {
    return {
      text: `${head}${line.slice(size)}`,
      start: Math.max(lineStart, start - size),
      end: Math.max(lineStart, end - size),
    };
  }
  return {
    text: `${head}${prefix}${line}`,
    start: start + size,
    end: end + size,
  };
}

function wordCountOf(text: string) {
  const words = wordsOf(text);
  return words.filter((word) => HAS_LETTER.test(word)).length;
}

export default function Editor03() {
  const [text, setText] = useState(FIRST_TEXT);
  const [view, setView] = useState<View>('split');
  const [range, setRange] = useState<TextRange | null>(null);
  const field = usePlacedRange(range);
  const words = wordCountOf(text);
  const isBlank = text.trim() === '';

  function runTool(tool: Tool) {
    if (!field.current) {
      return;
    }
    const edit = tool.apply(text, rangeOf(field.current));
    setText(edit.text);
    setRange({ start: edit.start, end: edit.end });
  }

  function pressKey(event: React.KeyboardEvent) {
    const hasCommand = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    const tool = TOOLS.find(({ shortcut }) => shortcut === key);
    if (hasCommand && tool) {
      event.preventDefault();
      runTool(tool);
    }
  }

  return (
    <section
      aria-label='Markdown editor'
      data-view={view}
      className={cn('group/editor w-full max-w-4xl overflow-hidden', CARD)}
    >
      <header className='bg-foreground/[0.03] flex flex-wrap items-center gap-2 p-1.5'>
        <div
          role='toolbar'
          aria-label='Markdown marks'
          className='flex items-center gap-0.5 group-data-[view=preview]/editor:invisible'
        >
          {TOOLS.map((tool) => (
            <Button
              key={tool.label}
              variant='ghost'
              size='icon-sm'
              className='text-muted-foreground hover:text-foreground'
              aria-label={tool.label}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => runTool(tool)}
            >
              <tool.icon />
            </Button>
          ))}
        </div>
        <Segments
          className='ml-auto'
          label='View'
          value={view}
          segments={VIEWS}
          onValueChange={setView}
        />
      </header>
      <div data-view={view} className={PANES}>
        <div className={SOURCE_PANE}>
          <textarea
            ref={field}
            className={SOURCE}
            aria-label='Markdown source'
            placeholder='Write in Markdown'
            spellCheck={false}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={pressKey}
          />
        </div>
        <div className={PREVIEW_PANE} aria-label='Preview' role='region'>
          {isBlank && (
            <p className='text-muted-foreground text-[13px]'>
              The preview appears as you write.
            </p>
          )}
          <Markdown>{text}</Markdown>
        </div>
      </div>
      <footer className='text-muted-foreground flex items-center justify-between px-4 py-1.5 text-xs'>
        <span className='tabular-nums'>{countOf(words, 'word')}</span>
        <CopyButton text={text} label='Copy the Markdown' />
      </footer>
    </section>
  );
}

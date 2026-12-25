'use client';

import { useState, type KeyboardEvent } from 'react';

import { countOf, wordsOf } from '@/registry/ndeko/lib/words';
import {
  Menubar,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
} from '@/registry/ndeko/ui/menubar';
import { Textarea } from '@/registry/ndeko/ui/textarea';

const CARD =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-xl flex-col gap-1 rounded-2xl p-1';

const PAGE =
  'bg-card hairline-ring ring-border rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const STARTERS = [
  {
    name: 'Meeting notes',
    text: 'Present:\nDecided:\nTo do before next time:',
  },
  { name: 'Packing list', text: 'Clothes:\nPapers:\nFor the road:' },
  {
    name: 'Letter',
    text: 'Dear Maren,\n\nThank you for your message.\n\nKind regards,',
  },
];

/** A letter that starts the text, or the first one after a full stop or a new line. */
const SENTENCE_START = /(?:^|[.\n])\P{L}*\p{L}/gu;

const CASES = [
  { name: 'Sentence case', cased: sentenceCasedOf },
  { name: 'Lower case', cased: (text: string) => text.toLowerCase() },
  { name: 'Capitals', cased: (text: string) => text.toUpperCase() },
];

type Draft = {
  text: string;
  past: readonly string[];
  future: readonly string[];
};

const FIRST_DRAFT: Draft = {
  text: 'Meeting with the lighthouse keeper on Tuesday. Bring the tide tables, the spare lamp and the signed logbook.',
  past: [],
  future: [],
};

function writtenOf(draft: Draft, text: string): Draft {
  if (text === draft.text) {
    return draft;
  }
  return { text, past: [...draft.past, draft.text], future: [] };
}

function undoneOf({ text, past, future }: Draft): Draft {
  const previous = past.at(-1);
  if (previous === undefined) {
    return { text, past, future };
  }
  return {
    text: previous,
    past: past.slice(0, -1),
    future: [...future, text],
  };
}

function redoneOf({ text, past, future }: Draft): Draft {
  const next = future.at(-1);
  if (next === undefined) {
    return { text, past, future };
  }
  return { text: next, past: [...past, text], future: future.slice(0, -1) };
}

function tidiedOf(text: string) {
  const lines = text.replace(/\n$/, '').split('\n');
  const tidied = lines.map((line) => wordsOf(line).join(' '));
  return tidied.join('\n');
}

function sentenceCasedOf(text: string) {
  const lower = text.toLowerCase();
  return lower.replace(SENTENCE_START, (start) => start.toUpperCase());
}

function countTextOf(text: string) {
  const words = countOf(wordsOf(text).length, 'word');
  const letters = countOf(Array.from(text).length, 'character');
  return `${words}, ${letters}`;
}

export default function Menubar01() {
  const [draft, setDraft] = useState(FIRST_DRAFT);
  const { text, past, future } = draft;
  const isBlank = text === '';

  function write(next: string) {
    setDraft(writtenOf(draft, next));
  }

  function pressKey(event: KeyboardEvent) {
    const isCommand = event.ctrlKey || event.metaKey;
    if (!isCommand) {
      return;
    }
    if (event.key === 'z') {
      event.preventDefault();
      setDraft(undoneOf(draft));
    }
    if (event.key === 'y') {
      event.preventDefault();
      setDraft(redoneOf(draft));
    }
  }

  return (
    <div className={CARD}>
      <Menubar label='Document' className='bg-transparent shadow-none ring-0'>
        <MenubarMenu value='file' label='File'>
          <MenubarItem disabled={isBlank} onClick={() => write('')}>
            New blank page
          </MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>Start from</MenubarSubTrigger>
            <MenubarSubContent>
              {STARTERS.map((starter) => (
                <MenubarItem
                  key={starter.name}
                  onClick={() => write(starter.text)}
                >
                  {starter.name}
                </MenubarItem>
              ))}
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem
            variant='destructive'
            onClick={() => setDraft(FIRST_DRAFT)}
          >
            Go back to the first version
          </MenubarItem>
        </MenubarMenu>
        <MenubarMenu value='edit' label='Edit'>
          <MenubarItem
            disabled={past.length === 0}
            onClick={() => setDraft(undoneOf(draft))}
          >
            Undo
            <MenubarShortcut>Ctrl Z</MenubarShortcut>
          </MenubarItem>
          <MenubarItem
            disabled={future.length === 0}
            onClick={() => setDraft(redoneOf(draft))}
          >
            Redo
            <MenubarShortcut>Ctrl Y</MenubarShortcut>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem disabled={isBlank} onClick={() => write(tidiedOf(text))}>
            Remove extra spaces
          </MenubarItem>
        </MenubarMenu>
        <MenubarMenu value='format' label='Format' disabled={isBlank}>
          {CASES.map(({ name, cased }) => (
            <MenubarItem key={name} onClick={() => write(cased(text))}>
              {name}
            </MenubarItem>
          ))}
        </MenubarMenu>
      </Menubar>
      <div className={PAGE}>
        <Textarea
          className='min-h-40 resize-none border-0 bg-transparent p-0 leading-relaxed shadow-none ring-0 focus-visible:ring-0 dark:bg-transparent'
          aria-label='Page text'
          placeholder='Write, or start from a page in the File menu'
          value={text}
          onChange={(event) => write(event.target.value)}
          onKeyDown={pressKey}
        />
      </div>
      <p className='text-muted-foreground px-3 py-1.5 text-xs tabular-nums'>
        {countTextOf(text)}
      </p>
    </div>
  );
}

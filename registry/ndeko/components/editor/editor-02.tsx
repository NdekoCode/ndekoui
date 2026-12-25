'use client';

import { useState } from 'react';

import {
  Heading1Icon,
  Heading2Icon,
  ListChecksIcon,
  ListIcon,
  ListOrderedIcon,
  QuoteIcon,
  TypeIcon,
} from '@/registry/ndeko/lib/icons';
import { MENU_ITEM } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import { Kbd } from '@/registry/ndeko/ui/kbd';

import { BlockRows } from './_parts/block-rows';
import { BLOCK_LOOKS, type Block, type BlockKind } from './_parts/blocks';
import { steppedIndex } from './_parts/steps';
import { CARD, LAYER } from './_parts/surface';
import {
  useBlockEditor,
  type BlockEditor,
  type BlockKeyEvent,
} from './_parts/use-block-editor';

const MENU =
  'top-full left-0 mt-1.5 flex max-h-80 w-64 max-w-full origin-top-left flex-col overflow-y-auto';

const GLYPH =
  'bg-foreground/5 text-muted-foreground flex size-7 shrink-0 items-center justify-center rounded-md [&_svg]:size-4';

const CHOICES = [
  { kind: 'text', icon: TypeIcon },
  { kind: 'heading', icon: Heading1Icon },
  { kind: 'subheading', icon: Heading2Icon },
  { kind: 'bullet', icon: ListIcon },
  { kind: 'number', icon: ListOrderedIcon },
  { kind: 'check', icon: ListChecksIcon },
  { kind: 'quote', icon: QuoteIcon },
] as const;

const FIRST_BLOCKS: readonly Block[] = [
  { id: 1, kind: 'heading', text: 'Recipe card' },
  {
    id: 2,
    kind: 'text',
    text: 'Start an empty line with a slash to choose what it becomes.',
  },
  { id: 3, kind: 'check', text: 'Toast the walnuts', isDone: true },
  { id: 4, kind: 'check', text: 'Slice the pears, not too thin' },
  { id: 5, kind: 'text', text: '' },
];

function choicesFor(text: string) {
  const query = text.slice(1).trim().toLowerCase();
  return CHOICES.filter(({ kind }) => {
    const label = BLOCK_LOOKS[kind].label.toLowerCase();
    return label.includes(query);
  });
}

function useSlashMenu(editor: BlockEditor) {
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const text = editor.activeBlock?.text ?? '';
  const isOpen = text.startsWith('/') && text !== dismissed;
  const choices = choicesFor(text);
  const lastIndex = Math.max(choices.length - 1, 0);
  const current = Math.min(index, lastIndex);

  function pick(kind: BlockKind) {
    setIndex(0);
    editor.replaceActive('', kind);
  }

  function pressKey(event: BlockKeyEvent) {
    if (!isOpen) {
      return false;
    }
    switch (event.key) {
      case 'ArrowDown':
        setIndex(steppedIndex(current, choices.length, true));
        return true;
      case 'ArrowUp':
        setIndex(steppedIndex(current, choices.length, false));
        return true;
      case 'Escape':
        setDismissed(text);
        return true;
      case 'Enter':
      case 'Tab': {
        const choice = choices[current];
        if (!choice) {
          return false;
        }
        pick(choice.kind);
        return true;
      }
      default:
        setIndex(0);
        return false;
    }
  }

  return { isOpen, choices, current, light: setIndex, pick, pressKey };
}

type SlashMenu = ReturnType<typeof useSlashMenu>;

function MenuLayer({ menu }: { menu: SlashMenu }) {
  if (!menu.isOpen) {
    return null;
  }
  const isEmpty = menu.choices.length === 0;

  return (
    <div className={cn(LAYER, MENU)}>
      {isEmpty && (
        <p className='text-muted-foreground px-2 py-3 text-[13px]'>
          No block has this name.
        </p>
      )}
      <div
        role='listbox'
        aria-label='Turn the line into'
        className='flex flex-col'
      >
        {menu.choices.map(({ kind, icon: Icon }, position) => {
          const isCurrent = position === menu.current;
          return (
            <div
              key={kind}
              role='option'
              aria-selected={isCurrent}
              className={cn(MENU_ITEM, 'h-auto py-1')}
              data-highlighted={isCurrent || undefined}
              onMouseEnter={() => menu.light(position)}
              onMouseDown={(event) => {
                event.preventDefault();
                menu.pick(kind);
              }}
            >
              <span className={GLYPH}>
                <Icon />
              </span>
              <span className='flex min-w-0 flex-col'>
                <span className='truncate text-[13px]'>
                  {BLOCK_LOOKS[kind].label}
                </span>
                <span className='text-muted-foreground truncate text-xs'>
                  {BLOCK_LOOKS[kind].hint}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Editor02() {
  const editor = useBlockEditor(FIRST_BLOCKS);
  const menu = useSlashMenu(editor);

  return (
    <section
      aria-label='Page with a slash menu'
      className={cn(
        CARD,
        'flex min-h-[27rem] w-full max-w-lg flex-col gap-5 px-6 pt-6 pb-4'
      )}
    >
      <BlockRows
        editor={editor}
        label='Page text'
        onKey={menu.pressKey}
        layer={<MenuLayer menu={menu} />}
      />
      <p className='text-muted-foreground mt-auto flex items-center gap-1.5 text-xs'>
        <Kbd>/</Kbd>
        opens the menu,
        <Kbd>Esc</Kbd>
        keeps the slash as text
      </p>
    </section>
  );
}

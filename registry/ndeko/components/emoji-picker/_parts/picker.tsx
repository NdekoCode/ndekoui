'use client';

import { useId, useRef, useState } from 'react';

import {
  ClockIcon,
  CoffeeIcon,
  HashIcon,
  LeafIcon,
  LightbulbIcon,
  PlaneIcon,
  SearchIcon,
  SmileIcon,
  TrophyIcon,
  UsersIcon,
} from '@/registry/ndeko/lib/icons';

import {
  emojiOf,
  remembered,
  toned,
  TONES,
  type Emoji,
  type Section,
} from './emojis';
import {
  emojiAt,
  FIRST_SPOT,
  movedSpot,
  scrollFor,
  sectionAt,
  sectionsOf,
  topOf,
  VIEW_PX,
  type Spot,
} from './sections';

const SEARCH =
  'hairline-b border-border flex h-10 items-center gap-2 px-3 [&_svg]:text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0';

const SEARCH_FIELD =
  'placeholder:text-muted-foreground/75 h-full min-w-0 flex-1 bg-transparent text-base outline-none md:text-[13px]';

const BODY = 'relative overflow-y-auto overscroll-contain px-2';

const HEADING =
  'bg-popover text-muted-foreground sticky top-0 z-10 flex h-7 items-center px-1 text-xs font-medium';

const CELL =
  'data-active:bg-foreground/[0.08] flex size-9 cursor-pointer items-center justify-center rounded-md text-[22px] leading-none transition-transform duration-150 select-none active:scale-90 motion-reduce:transition-none';

const TAB =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/40 aria-pressed:text-primary-ink aria-pressed:bg-primary/10 flex size-8 cursor-pointer items-center justify-center rounded-full outline-none transition-colors duration-150 focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4';

const TONE =
  'focus-visible:ring-ring/40 aria-checked:bg-foreground/[0.08] hover:bg-foreground/5 flex size-7 cursor-pointer items-center justify-center rounded-full text-base leading-none outline-none focus-visible:ring-[3px]';

const FOOT = 'hairline-t border-border flex h-11 items-center gap-2 px-3';

const TABS = [
  { name: 'Recent', Icon: ClockIcon },
  { name: 'Smileys', Icon: SmileIcon },
  { name: 'People', Icon: UsersIcon },
  { name: 'Nature', Icon: LeafIcon },
  { name: 'Food', Icon: CoffeeIcon },
  { name: 'Activities', Icon: TrophyIcon },
  { name: 'Travel', Icon: PlaneIcon },
  { name: 'Objects', Icon: LightbulbIcon },
  { name: 'Symbols', Icon: HashIcon },
];

const HAND: Emoji = { glyph: '✋', name: 'raised hand', hasTone: true };

function firstRecents() {
  const emojis = ['🎉', '👍', '🚀', '👀'].map(emojiOf);
  return emojis.filter((emoji) => emoji !== undefined);
}

export function usePickerMemory() {
  const [recents, setRecents] = useState<readonly Emoji[]>(firstRecents);
  const [tone, setTone] = useState(0);
  return { recents, setRecents, tone, setTone };
}

export type PickerMemory = ReturnType<typeof usePickerMemory>;

type EmojiCellProps = {
  id: string;
  emoji: Emoji;
  tone: number;
  isActive: boolean;
  onEnter: () => void;
  onPick: () => void;
};

function EmojiCell({
  id,
  emoji,
  tone,
  isActive,
  onEnter,
  onPick,
}: EmojiCellProps) {
  return (
    <div
      id={id}
      role='option'
      aria-selected={isActive}
      aria-label={emoji.name}
      data-active={isActive || undefined}
      className={CELL}
      onPointerEnter={onEnter}
      onPointerDown={(event) => event.preventDefault()}
      onClick={onPick}
    >
      {toned(emoji, tone)}
    </div>
  );
}

type CategoryTabsProps = {
  sections: readonly Section[];
  currentName: string | undefined;
  onJump: (top: number) => void;
};

function CategoryTabs({ sections, currentName, onJump }: CategoryTabsProps) {
  return (
    <div
      role='group'
      aria-label='Categories'
      className='hairline-t border-border flex items-center justify-between px-2 py-1'
    >
      {TABS.map(({ name, Icon }) => {
        const place = sections.findIndex((section) => section.name === name);
        return (
          <button
            key={name}
            type='button'
            aria-label={name}
            aria-pressed={currentName === name}
            disabled={place === -1}
            className={TAB}
            onClick={() => onJump(topOf(sections, place))}
          >
            <Icon />
          </button>
        );
      })}
    </div>
  );
}

type EmojiPickerProps = {
  memory: PickerMemory;
  onPick: (glyph: string) => void;
};

export function EmojiPicker({ memory, onPick }: EmojiPickerProps) {
  const { recents, setRecents, tone, setTone } = memory;
  const base = useId();
  const body = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(FIRST_SPOT);
  const [scrollTop, setScrollTop] = useState(0);
  const [openedWith] = useState(recents);
  const listId = `${base}-list`;
  const sections = sectionsOf(query, openedWith);
  const currentName = sections[sectionAt(sections, scrollTop)]?.name;
  const shown = emojiAt(sections, active);

  function cellIdOf(spot: Spot) {
    return `${base}-${spot.section}-${spot.index}`;
  }

  function scrollBody(top: number) {
    body.current?.scrollTo({ top, behavior: 'instant' });
  }

  function pick(emoji: Emoji) {
    setRecents(remembered(recents, emoji));
    onPick(toned(emoji, tone));
  }

  function search(event: React.ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
    setActive(FIRST_SPOT);
    scrollBody(0);
  }

  function pressKey(event: React.KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (shown) {
        pick(shown);
      }
      return;
    }
    const next = movedSpot(sections, active, event.key);
    if (!next) {
      return;
    }
    event.preventDefault();
    setActive(next);
    scrollBody(scrollFor(sections, next, scrollTop));
  }

  return (
    <div className='flex w-76 max-w-full flex-col'>
      <div className={SEARCH}>
        <SearchIcon />
        <input
          type='text'
          role='combobox'
          aria-label='Search emoji'
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={cellIdOf(active)}
          placeholder='Search emoji'
          autoComplete='off'
          className={SEARCH_FIELD}
          value={query}
          onKeyDown={pressKey}
          onChange={search}
        />
      </div>
      <div
        ref={body}
        id={listId}
        role='listbox'
        aria-label='Emoji'
        className={BODY}
        style={{ height: VIEW_PX }}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      >
        {sections.map((section, place) => (
          <div key={section.name} role='group' aria-label={section.name}>
            <div className={HEADING}>{section.name}</div>
            <div className='grid grid-cols-8'>
              {section.emojis.map((emoji, index) => {
                const spot = { section: place, index };
                const isInSection = place === active.section;
                const isActive = isInSection && index === active.index;
                return (
                  <EmojiCell
                    key={emoji.glyph}
                    id={cellIdOf(spot)}
                    emoji={emoji}
                    tone={tone}
                    isActive={isActive}
                    onEnter={() => setActive(spot)}
                    onPick={() => pick(emoji)}
                  />
                );
              })}
            </div>
          </div>
        ))}
        {sections.length === 0 && (
          <p
            role='status'
            className='text-muted-foreground px-6 py-20 text-center text-[13px]'
          >
            No emoji goes by that name. Try a feeling or a thing, like happy or
            cake.
          </p>
        )}
      </div>
      <CategoryTabs
        sections={sections}
        currentName={currentName}
        onJump={scrollBody}
      />
      <div className={FOOT}>
        {shown && (
          <>
            <span className='text-xl leading-none'>{toned(shown, tone)}</span>
            <span className='min-w-0 flex-1 truncate text-xs'>
              {shown.name}
            </span>
          </>
        )}
        {!shown && <span className='flex-1' />}
        <div
          role='radiogroup'
          aria-label='Skin tone'
          className='flex items-center'
        >
          {TONES.map(({ label }, index) => (
            <button
              key={label}
              type='button'
              role='radio'
              aria-label={label}
              aria-checked={tone === index}
              className={TONE}
              onClick={() => setTone(index)}
            >
              {toned(HAND, index)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

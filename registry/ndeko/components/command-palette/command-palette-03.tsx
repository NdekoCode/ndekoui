'use client';

import { Command } from 'cmdk';
import { useState } from 'react';

import {
  BookOpenIcon,
  CalendarIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  HistoryIcon,
  ImageIcon,
  MapPinIcon,
  PinIcon,
  StickyNoteIcon,
  UsersIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/registry/ndeko/ui/command';

import { keepEnter } from './_parts/keep-enter';
import { FOOT, INNER, PALETTE } from './_parts/looks';

const DOCUMENTS = [
  { name: 'Spring menu', place: 'Kitchen', icon: FileTextIcon },
  { name: 'Flour prices', place: 'Buying', icon: FileSpreadsheetIcon },
  { name: 'Delivery routes', place: 'Van', icon: MapPinIcon },
  { name: 'Holiday calendar', place: 'Team', icon: CalendarIcon },
  { name: 'Oven manual', place: 'Kitchen', icon: BookOpenIcon },
  { name: 'Window photos', place: 'Shop', icon: ImageIcon },
  { name: 'Supplier list', place: 'Buying', icon: UsersIcon },
  { name: 'Night shift notes', place: 'Team', icon: StickyNoteIcon },
];

const FIRST_PINNED = ['Spring menu'];

const FIRST_RECENT = ['Delivery routes', 'Oven manual', 'Flour prices'];

const RECENT_KEPT = 4;

function documentsNamed(names: readonly string[]) {
  return names.flatMap((name) =>
    DOCUMENTS.filter((document) => document.name === name)
  );
}

function without(names: readonly string[], name: string) {
  return names.filter((kept) => kept !== name);
}

function withFirst(names: readonly string[], name: string) {
  const next = [name, ...without(names, name)];
  return next.slice(0, RECENT_KEPT);
}

function pinTextOf(isPinned: boolean) {
  if (isPinned) {
    return 'Unpin';
  }
  return 'Pin';
}

function messageOf(opened: string | null) {
  if (opened) {
    return `${opened} is open`;
  }
  return 'Pick a document to open it';
}

export default function CommandPalette03() {
  const [pinned, setPinned] = useState(FIRST_PINNED);
  const [recent, setRecent] = useState(FIRST_RECENT);
  const [lit, setLit] = useState('');
  const [opened, setOpened] = useState<string | null>(null);
  const others = DOCUMENTS.filter(({ name }) => {
    const isListed = pinned.includes(name) || recent.includes(name);
    return !isListed;
  });
  const groups = [
    { heading: 'Pinned', documents: documentsNamed(pinned) },
    { heading: 'Recent', documents: documentsNamed(recent) },
    { heading: 'Everything else', documents: others },
  ];
  const filledGroups = groups.filter((group) => group.documents.length > 0);
  const isLitPinned = pinned.includes(lit);

  function open(name: string) {
    setOpened(name);
    if (!pinned.includes(name)) {
      setRecent(withFirst(recent, name));
    }
  }

  function togglePin() {
    if (isLitPinned) {
      setPinned(without(pinned, lit));
      setRecent(withFirst(recent, lit));
      return;
    }
    setPinned([...pinned, lit]);
    setRecent(without(recent, lit));
  }

  return (
    <section
      aria-label='Documents'
      className='flex w-full max-w-lg flex-col gap-3'
    >
      <div className={PALETTE}>
        <Command
          label='Open a document'
          className={INNER}
          value={lit}
          onValueChange={setLit}
        >
          <CommandInput
            placeholder='Open a document'
            aria-label='Search a document'
          />
          <CommandList className='max-h-80'>
            <CommandEmpty>No document has that name</CommandEmpty>
            {filledGroups.map(({ heading, documents }) => (
              <CommandGroup key={heading} heading={heading}>
                {documents.map(({ name, place, icon: Icon }) => (
                  <CommandItem
                    key={name}
                    value={name}
                    onSelect={() => open(name)}
                  >
                    <Icon />
                    <span className='flex-1 truncate'>{name}</span>
                    <span className='text-muted-foreground text-xs'>
                      {place}
                    </span>
                    {pinned.includes(name) && (
                      <PinIcon className='text-primary-ink size-3.5' />
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
          <div className={FOOT}>
            <p role='status' className='min-w-0 flex-1 truncate'>
              {messageOf(opened)}
            </p>
            <Button
              variant='ghost'
              size='sm'
              disabled={!recent.includes(lit)}
              onKeyDown={keepEnter}
              onClick={() => setRecent(without(recent, lit))}
            >
              <HistoryIcon />
              Forget
            </Button>
            <Button
              variant='ghost'
              size='sm'
              disabled={lit === ''}
              onKeyDown={keepEnter}
              onClick={togglePin}
            >
              <PinIcon />
              {pinTextOf(isLitPinned)}
            </Button>
          </div>
        </Command>
      </div>
    </section>
  );
}

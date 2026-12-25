'use client';

import { useId, useState, type KeyboardEvent } from 'react';

import { MapPinIcon, SearchIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { wordsOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';

import { OPTION, presentIf } from './_parts/looks';
import { keyOf, leavesUnder, nameAt, textOf, type Path } from './_parts/places';

const RESULTS_SHOWN = 6;

const ALL_LEAVES = leavesUnder([]);

const FIELD =
  'bg-background hairline-ring ring-border focus-within:ring-ring/50 flex h-9 items-center gap-2 rounded-md pr-1 pl-3 transition-shadow duration-150 focus-within:ring-[3px] [&_svg]:size-4 [&_svg]:shrink-0';

const LIST =
  'surface-raised absolute inset-x-0 top-full z-20 mt-1.5 flex flex-col gap-px rounded-xl p-1 transition-[opacity,translate] duration-150 ease-(--ease-out-strong) starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-opacity';

type Finder = {
  query: string;
  lit: number;
  chosen: Path | null;
  isOpen: boolean;
};

const EMPTY_FINDER: Finder = {
  query: '',
  lit: 0,
  chosen: null,
  isOpen: false,
};

function matches(path: Path, words: readonly string[]) {
  const text = textOf(path).toLowerCase();
  return words.every((word) => text.includes(word));
}

function resultsOf(query: string) {
  const words = wordsOf(query.toLowerCase());
  const found = ALL_LEAVES.filter((path) => matches(path, words));
  return found.slice(0, RESULTS_SHOWN);
}

function chosenOf(finder: Finder, path: Path): Finder {
  return { ...finder, query: textOf(path), chosen: path, isOpen: false };
}

function leftOf(finder: Finder): Finder {
  return { ...finder, query: textOf(finder.chosen ?? []), isOpen: false };
}

function openedOf(finder: Finder): Finder {
  if (finder.isOpen) {
    return finder;
  }
  return { ...finder, query: '', lit: 0, isOpen: true };
}

function litMovedOf(finder: Finder, step: number): Finder | null {
  const count = resultsOf(finder.query).length;
  if (count === 0) {
    return null;
  }
  return { ...finder, lit: (finder.lit + count + step) % count };
}

function enteredOf(finder: Finder): Finder | null {
  const path = resultsOf(finder.query)[finder.lit];
  if (!path || !finder.isOpen) {
    return null;
  }
  return chosenOf(finder, path);
}

function pressedOf(finder: Finder, key: string): Finder | null {
  switch (key) {
    case 'ArrowDown':
      if (!finder.isOpen) {
        return openedOf(finder);
      }
      return litMovedOf(finder, 1);
    case 'ArrowUp':
      return litMovedOf(finder, -1);
    case 'Enter':
      return enteredOf(finder);
    case 'Escape':
      if (!finder.isOpen) {
        return null;
      }
      return leftOf(finder);
    default:
      return null;
  }
}

function MarkedName({ name, query }: { name: string; query: string }) {
  const word = wordsOf(query).at(-1) ?? '';
  const start = name.toLowerCase().indexOf(word.toLowerCase());
  const hasMatch = word !== '' && start >= 0;
  if (!hasMatch) {
    return <span>{name}</span>;
  }
  const end = start + word.length;
  return (
    <>
      <span>{name.slice(0, start)}</span>
      <span className='text-primary-ink font-semibold'>
        {name.slice(start, end)}
      </span>
      <span>{name.slice(end)}</span>
    </>
  );
}

type ResultOptionProps = {
  id: string;
  path: Path;
  query: string;
  isLit: boolean;
  onLight: () => void;
  onChoose: () => void;
};

function ResultOption({
  id,
  path,
  query,
  isLit,
  onLight,
  onChoose,
}: ResultOptionProps) {
  return (
    <div
      id={id}
      role='option'
      aria-selected={isLit}
      data-on={presentIf(isLit)}
      className={cn(OPTION, 'h-11')}
      onPointerDown={(event) => event.preventDefault()}
      onPointerEnter={onLight}
      onClick={onChoose}
    >
      <MapPinIcon className='text-muted-foreground' />
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate'>
          <MarkedName name={nameAt(path)} query={query} />
        </span>
        <span className='text-muted-foreground truncate text-xs'>
          {textOf(path.slice(0, -1))}
        </span>
      </span>
    </div>
  );
}

export default function Cascader02() {
  const base = useId();
  const [finder, setFinder] = useState(EMPTY_FINDER);
  const { query, lit, chosen, isOpen } = finder;
  const results = resultsOf(query);
  const fieldId = `${base}-field`;
  const listId = `${base}-list`;

  function pressKey(event: KeyboardEvent) {
    const next = pressedOf(finder, event.key);
    if (!next) {
      return;
    }
    event.preventDefault();
    setFinder(next);
  }

  return (
    <div className='flex w-full max-w-sm flex-col gap-1.5'>
      <label htmlFor={fieldId} className='text-[13px] font-medium'>
        Where should it go?
      </label>
      <div className='relative'>
        <div className={FIELD}>
          <SearchIcon className='text-muted-foreground' />
          <input
            id={fieldId}
            type='text'
            role='combobox'
            autoComplete='off'
            placeholder='Type a shop, a town or a region'
            aria-expanded={isOpen}
            aria-controls={isOpen ? listId : undefined}
            aria-activedescendant={isOpen ? `${base}-${lit}` : undefined}
            className='placeholder:text-muted-foreground/75 h-full min-w-0 flex-1 bg-transparent text-base outline-none md:text-[13px]'
            value={query}
            onChange={(event) =>
              setFinder({
                ...finder,
                query: event.target.value,
                lit: 0,
                isOpen: true,
              })
            }
            onFocus={() => setFinder(openedOf)}
            onBlur={() => setFinder(leftOf)}
            onKeyDown={pressKey}
          />
          {chosen && (
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label='Clear the place'
              onClick={() => setFinder(EMPTY_FINDER)}
            >
              <XIcon />
            </Button>
          )}
        </div>
        {isOpen && (
          <div id={listId} role='listbox' aria-label='Places' className={LIST}>
            {results.map((path, index) => (
              <ResultOption
                key={keyOf(path)}
                id={`${base}-${index}`}
                path={path}
                query={query}
                isLit={index === lit}
                onLight={() => setFinder({ ...finder, lit: index })}
                onChoose={() => setFinder(chosenOf(finder, path))}
              />
            ))}
            {results.length === 0 && (
              <p
                role='status'
                className='text-muted-foreground px-3 py-6 text-center text-[13px]'
              >
                No place matches. Try the name of the town.
              </p>
            )}
          </div>
        )}
      </div>
      <p className='text-muted-foreground text-xs' role='status'>
        {chosen
          ? 'Saved. Orders after nine leave the next day.'
          : 'Several words narrow the list, like mill room.'}
      </p>
    </div>
  );
}

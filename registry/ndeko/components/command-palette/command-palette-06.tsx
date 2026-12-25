'use client';

import { Command } from 'cmdk';
import { useState } from 'react';

import { XIcon } from '@/registry/ndeko/lib/icons';
import {
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/registry/ndeko/ui/command';

import { keepEnter } from './_parts/keep-enter';

const SCOPES = [
  {
    name: 'Orders',
    entries: [
      { name: 'Order 1042', about: 'Harbor Row, 40 rye loaves' },
      { name: 'Order 1043', about: 'Pinecrest, two plum cakes' },
      { name: 'Order 1044', about: 'Mill Bridge, 90 rolls' },
    ],
  },
  {
    name: 'Customers',
    entries: [
      { name: 'Harbor Row Hotel', about: 'Orders every weekday' },
      { name: 'Pinecrest School', about: 'Closed until Monday' },
      { name: 'Saltmarsh Market', about: 'Pays by transfer' },
    ],
  },
  {
    name: 'Products',
    entries: [
      { name: 'Rye loaf', about: '14 left today' },
      { name: 'Plum cake', about: '2 left today' },
      { name: 'Poppy roll', about: '48 left today' },
    ],
  },
  {
    name: 'Notes',
    entries: [
      { name: 'Rye starter', about: 'Fed at five, again at noon' },
      { name: 'Harbor Row contact', about: 'Ask for the kitchen door' },
      { name: 'Plum supplier', about: 'Last delivery on the 28th' },
    ],
  },
];

type Scope = (typeof SCOPES)[number];

const CHIP =
  'bg-primary/12 text-primary-ink focus-visible:ring-ring/40 flex h-6 cursor-pointer items-center gap-1 rounded-full px-2.5 text-xs font-medium outline-none transition-[opacity,scale] duration-200 ease-(--ease-out-strong) focus-visible:ring-[3px] starting:scale-90 starting:opacity-0 motion-reduce:transition-opacity [&_svg]:size-3';

const OFFER =
  'text-muted-foreground hover:text-foreground hairline-ring ring-border focus-visible:ring-ring/40 flex h-6 cursor-pointer items-center rounded-full px-2.5 text-xs outline-none transition-colors duration-150 focus-visible:ring-[3px]';

function scopeTypedIn(text: string) {
  const typed = text.toLowerCase();
  return SCOPES.find(({ name }) => typed === `${name.toLowerCase()}:`);
}

function shownScopesOf(scopes: readonly Scope[]) {
  if (scopes.length === 0) {
    return SCOPES;
  }
  return scopes;
}

function messageOf(opened: string | null) {
  if (opened) {
    return `${opened} is open`;
  }
  return 'Type a group and a colon to stay in it, like notes:';
}

export default function CommandPalette06() {
  const [query, setQuery] = useState('');
  const [scopes, setScopes] = useState<readonly Scope[]>([]);
  const [opened, setOpened] = useState<string | null>(null);
  const freeScopes = SCOPES.filter((scope) => !scopes.includes(scope));

  function add(scope: Scope) {
    if (!scopes.includes(scope)) {
      setScopes([...scopes, scope]);
    }
  }

  function remove(scope: Scope) {
    setScopes(scopes.filter((kept) => kept !== scope));
  }

  function typeText(text: string) {
    const scope = scopeTypedIn(text);
    if (scope) {
      add(scope);
      setQuery('');
      return;
    }
    setQuery(text);
  }

  function pressKey(event: React.KeyboardEvent) {
    const dropsScope = event.key === 'Backspace' && query === '';
    if (dropsScope) {
      setScopes(scopes.slice(0, -1));
    }
  }

  return (
    <section
      aria-label='Search the shop'
      className='flex w-full max-w-2xl flex-col gap-4'
    >
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-balance'>Search the shop</h2>
        <p role='status' className='text-muted-foreground text-[13px]'>
          {messageOf(opened)}
        </p>
      </div>
      <div className='bg-card hairline-ring ring-border overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
        <Command
          label='Search the shop'
          className='flex flex-col **:data-[slot=command-input-wrapper]:h-12'
        >
          <div onKeyDown={pressKey}>
            <CommandInput
              placeholder='Orders, customers, products, notes'
              aria-label='Search the shop'
              value={query}
              onValueChange={typeText}
            />
          </div>
          <div
            className='hairline-b border-border flex flex-wrap items-center gap-1.5 px-3 py-2'
            role='group'
            aria-label='Where to search'
            onKeyDown={keepEnter}
          >
            {scopes.map((scope) => (
              <button
                key={scope.name}
                type='button'
                className={CHIP}
                aria-label={`Stop searching only in ${scope.name}`}
                onClick={() => remove(scope)}
              >
                {scope.name}
                <XIcon />
              </button>
            ))}
            {freeScopes.map((scope) => (
              <button
                key={scope.name}
                type='button'
                className={OFFER}
                aria-label={`Search in ${scope.name}`}
                onClick={() => add(scope)}
              >
                {scope.name}
              </button>
            ))}
          </div>
          <CommandList className='h-80 max-h-none'>
            <CommandEmpty>
              Nothing matches. Try fewer letters, or search everywhere.
            </CommandEmpty>
            {shownScopesOf(scopes).map((scope) => (
              <CommandGroup key={scope.name} heading={scope.name}>
                {scope.entries.map(({ name, about }) => (
                  <CommandItem
                    key={name}
                    className='h-10'
                    value={`${name} ${about}`}
                    onSelect={() => setOpened(name)}
                  >
                    <span className='shrink-0 font-medium'>{name}</span>
                    <span className='text-muted-foreground truncate text-xs'>
                      {about}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </div>
    </section>
  );
}

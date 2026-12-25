'use client';

import { Command } from 'cmdk';
import { useState } from 'react';

import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckIcon,
  ChevronRightIcon,
  CircleDashedIcon,
  UserRoundIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/registry/ndeko/ui/command';
import { Kbd } from '@/registry/ndeko/ui/kbd';

import { keepEnter } from './_parts/keep-enter';
import { FOOT, HINT, INNER, PALETTE } from './_parts/looks';

const CRUMB =
  'bg-foreground/[0.06] flex h-6 items-center rounded-md px-2 text-xs font-medium transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:-translate-x-1 starting:opacity-0 motion-reduce:transition-opacity';

const FACT = 'flex items-center justify-between gap-3 text-[13px]';

const VALUE = 'font-medium transition-opacity duration-200 starting:opacity-0';

const PAGES = [
  {
    id: 'baker',
    title: 'Give to',
    prompt: 'Find a baker',
    icon: UserRoundIcon,
    choices: ['Ines Varga', 'Milo Brandt', 'Suri Okafor', 'Tove Lindahl'],
  },
  {
    id: 'stage',
    title: 'Change the stage',
    prompt: 'Pick a stage',
    icon: CircleDashedIcon,
    choices: ['Waiting', 'In the oven', 'Packed', 'Handed over'],
  },
  {
    id: 'day',
    title: 'Move to',
    prompt: 'Pick a day',
    icon: CalendarIcon,
    choices: ['Today', 'Tomorrow', 'Friday', 'Next week'],
  },
] as const;

type PageId = (typeof PAGES)[number]['id'];

const FIRST_VALUES: Record<PageId, string> = {
  baker: 'Milo Brandt',
  stage: 'Waiting',
  day: 'Friday',
};

export default function CommandPalette02() {
  const [pageId, setPageId] = useState<PageId | null>(null);
  const [query, setQuery] = useState('');
  const [values, setValues] = useState(FIRST_VALUES);
  const page = PAGES.find(({ id }) => id === pageId);

  function openPage(id: PageId | null) {
    setPageId(id);
    setQuery('');
  }

  function choose(id: PageId, choice: string) {
    setValues({ ...values, [id]: choice });
    openPage(null);
  }

  function pressKey(event: React.KeyboardEvent) {
    const isErasingNothing = event.key === 'Backspace' && query === '';
    const goesBack = event.key === 'Escape' || isErasingNothing;
    if (goesBack && page) {
      event.preventDefault();
      event.stopPropagation();
      openPage(null);
    }
  }

  return (
    <section
      aria-label='Order with a palette'
      className='flex w-full max-w-md flex-col gap-3'
    >
      <div className='bg-card hairline-ring ring-border flex flex-col gap-2 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
        <h3 className='text-sm font-medium'>Order 1042, 40 rye loaves</h3>
        <dl className='flex flex-col gap-1.5' aria-live='polite'>
          {PAGES.map(({ id, title }) => (
            <div key={id} className={FACT}>
              <dt className='text-muted-foreground'>{title}</dt>
              <dd>
                <span key={values[id]} className={VALUE}>
                  {values[id]}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={PALETTE} onKeyDown={pressKey}>
        <Command label='Change the order' className={INNER}>
          <div className='flex h-9 items-center gap-1 px-2 pt-2'>
            {page && (
              <Button
                variant='ghost'
                size='icon-sm'
                aria-label='Back to the order'
                onKeyDown={keepEnter}
                onClick={() => openPage(null)}
              >
                <ArrowLeftIcon />
              </Button>
            )}
            <span className='text-muted-foreground px-1 text-xs'>
              Order 1042
            </span>
            {page && (
              <span key={page.id} className={CRUMB}>
                {page.title}
              </span>
            )}
          </div>
          <CommandInput
            placeholder={page?.prompt ?? 'What should change?'}
            aria-label='Search a change'
            value={query}
            onValueChange={setQuery}
          />
          <CommandList className='h-44'>
            <CommandEmpty>Nothing here has that name</CommandEmpty>
            {!page &&
              PAGES.map(({ id, title, icon: Icon }) => (
                <CommandItem
                  key={id}
                  value={title}
                  onSelect={() => openPage(id)}
                >
                  <Icon />
                  <span className='flex-1 truncate'>{title}</span>
                  <span className='text-muted-foreground text-xs'>
                    {values[id]}
                  </span>
                  <ChevronRightIcon />
                </CommandItem>
              ))}
            {page?.choices.map((choice) => (
              <CommandItem
                key={choice}
                value={choice}
                onSelect={() => choose(page.id, choice)}
              >
                <span className='flex-1 truncate'>{choice}</span>
                {values[page.id] === choice && (
                  <CheckIcon className='text-primary-ink' />
                )}
              </CommandItem>
            ))}
          </CommandList>
          <div className={FOOT}>
            <span className={HINT}>
              <Kbd>Enter</Kbd>
              choose
            </span>
            <span className={HINT}>
              <Kbd>Backspace</Kbd>
              go back
            </span>
          </div>
        </Command>
      </div>
    </section>
  );
}

'use client';

import { useState } from 'react';

import {
  CalendarIcon,
  CheckIcon,
  ListIcon,
  MoonIcon,
  PackageIcon,
  PrinterIcon,
  ScanIcon,
  SearchIcon,
  SettingsIcon,
  ShoppingBagIcon,
  UserRoundPlusIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@/registry/ndeko/ui/command';
import { Kbd, KbdGroup } from '@/registry/ndeko/ui/kbd';

import { FOOT, HINT } from './_parts/looks';

const GROUPS = [
  {
    name: 'Create',
    actions: [
      {
        name: 'New order',
        icon: ShoppingBagIcon,
        keys: 'N',
        done: 'A new order is ready to fill in',
      },
      {
        name: 'New customer',
        icon: UserRoundPlusIcon,
        keys: 'C',
        done: 'A new customer card is open',
      },
      {
        name: 'Scan a delivery note',
        icon: ScanIcon,
        keys: 'S',
        done: 'Hold the note in front of the camera',
      },
    ],
  },
  {
    name: 'Go to',
    actions: [
      { name: 'Today', icon: CalendarIcon, keys: '1', done: 'Showing today' },
      {
        name: 'Orders',
        icon: ListIcon,
        keys: '2',
        done: 'Showing the orders',
      },
      {
        name: 'Stock',
        icon: PackageIcon,
        keys: '3',
        done: 'Showing the stock',
      },
    ],
  },
  {
    name: 'This shop',
    actions: [
      {
        name: 'Print the labels',
        icon: PrinterIcon,
        keys: 'P',
        done: '12 labels sent to the printer',
      },
      {
        name: 'Close for the day',
        icon: MoonIcon,
        keys: 'D',
        done: 'The shop is closed until six',
      },
      {
        name: 'Settings',
        icon: SettingsIcon,
        keys: ',',
        done: 'Showing the settings',
      },
    ],
  },
];

const ACTIONS = GROUPS.flatMap((group) => group.actions);

function actionFor(key: string) {
  const wanted = key.toUpperCase();
  return ACTIONS.find((action) => action.keys === wanted);
}

export default function CommandPalette01() {
  const [isOpen, setIsOpen] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  function run(done: string) {
    setResult(done);
    setIsOpen(false);
  }

  function pressKey(event: React.KeyboardEvent) {
    const isCommand = event.metaKey || event.ctrlKey;
    const isOpening = isCommand && event.key === 'k';
    if (isOpening) {
      event.preventDefault();
      setIsOpen(true);
      return;
    }
    if (isCommand || isOpen) {
      return;
    }
    const action = actionFor(event.key);
    if (action) {
      event.preventDefault();
      run(action.done);
    }
  }

  return (
    <section
      aria-label='Shop actions'
      className='flex w-full max-w-md flex-col items-center gap-4'
      onKeyDown={pressKey}
    >
      <Button
        variant='outline'
        className='w-full max-w-72 justify-start'
        aria-haspopup='dialog'
        onClick={() => setIsOpen(true)}
      >
        <SearchIcon />
        <span className='text-muted-foreground flex-1 text-left font-normal'>
          Find an action
        </span>
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <p
        role='status'
        className='text-muted-foreground flex min-h-5 items-center gap-1.5 text-xs [&_svg]:size-3.5'
      >
        {result && <CheckIcon className='text-success-foreground' />}
        {result ?? 'Nothing has run yet'}
      </p>
      <CommandDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title='Shop actions'
        description='Search an action, then press Enter to run it.'
      >
        <CommandInput
          placeholder='Search an action'
          aria-label='Search an action'
        />
        <CommandList>
          <CommandEmpty>No action goes by that name</CommandEmpty>
          {GROUPS.map((group) => (
            <CommandGroup key={group.name} heading={group.name}>
              {group.actions.map(({ name, icon: Icon, keys, done }) => (
                <CommandItem key={name} value={name} onSelect={() => run(done)}>
                  <Icon />
                  <span className='flex-1 truncate'>{name}</span>
                  <CommandShortcut>{keys}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
        <div className={FOOT}>
          <span className={HINT}>
            <Kbd>Enter</Kbd>
            run
          </span>
          <span className={HINT}>
            <Kbd>Esc</Kbd>
            close
          </span>
          <span className='ml-auto'>
            The letters also work with the palette closed
          </span>
        </div>
      </CommandDialog>
    </section>
  );
}

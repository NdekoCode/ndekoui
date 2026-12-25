'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { AvatarArt } from '@/registry/ndeko/ui/avatar-art';

import type { Tab } from './data';
import {
  choicesOf,
  TAB_LABELS,
  tabsOf,
  withChoice,
  type Choice,
  type StudioProps,
} from './model';

const TAB =
  'focus-visible:ring-ring/25 shrink-0 cursor-pointer rounded-md px-2.5 py-1.5 text-left text-[13px] font-medium whitespace-nowrap outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const OPTION =
  'focus-visible:ring-ring/25 flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-lg p-2.5 outline-none transition-[background-color,box-shadow,scale] duration-150 focus-visible:ring-[3px] active:scale-[0.97] motion-reduce:transition-none';

function tabLookOf(isActive: boolean) {
  if (isActive) {
    return 'bg-foreground/[0.07] text-foreground';
  }
  return 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground';
}

function optionLookOf(isChosen: boolean) {
  if (isChosen) {
    return 'bg-primary/10 ring-primary ring-2';
  }
  return 'bg-foreground/[0.03] hover:bg-foreground/[0.06]';
}

export function PartTabs({ studio, setStudio }: StudioProps) {
  function show(tab: Tab) {
    setStudio((current) => ({ ...current, tab }));
  }

  return (
    <nav
      aria-label='Parts'
      className='flex shrink-0 gap-0.5 overflow-x-auto px-3 py-1 @3xl:flex-col @3xl:px-0'
    >
      {tabsOf(studio.art).map((tab) => {
        const isActive = tab === studio.tab;
        return (
          <button
            key={tab}
            type='button'
            aria-current={isActive || undefined}
            onClick={() => show(tab)}
            className={cn(TAB, tabLookOf(isActive))}
          >
            {TAB_LABELS[tab]}
          </button>
        );
      })}
    </nav>
  );
}

type PartOptionProps = {
  choice: Choice;
  onChoose: () => void;
};

function PartOption({ choice, onChoose }: PartOptionProps) {
  return (
    <button
      type='button'
      aria-pressed={choice.isChosen}
      onClick={onChoose}
      className={cn(OPTION, optionLookOf(choice.isChosen))}
    >
      <AvatarArt options={choice.art} className='size-14' />
      <span className='w-full truncate text-center text-xs font-medium'>
        {choice.label}
      </span>
    </button>
  );
}

export function PartOptions({ studio, setStudio }: StudioProps) {
  const { tab } = studio;

  function choose(choice: Choice) {
    setStudio((current) => withChoice(current, choice));
  }

  return (
    <div
      role='group'
      aria-label={TAB_LABELS[tab]}
      className='grid grid-cols-3 gap-2 p-1 @lg:grid-cols-4 @3xl:grid-cols-2 @5xl:grid-cols-3'
    >
      {choicesOf(studio).map((choice) => (
        <PartOption
          key={`${tab}-${choice.label}`}
          choice={choice}
          onChoose={() => choose(choice)}
        />
      ))}
    </div>
  );
}

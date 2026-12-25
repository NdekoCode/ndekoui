'use client';

import {
  FilesIcon,
  ListChecksIcon,
  WorkflowIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import { PANES, type Pane } from './model';

const TAB =
  'focus-visible:ring-ring/25 flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 rounded-md py-1.5 text-xs font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-5';

const PANE_ICONS = {
  Tasks: ListChecksIcon,
  Run: WorkflowIcon,
  Files: FilesIcon,
};

function tabLookOf(isActive: boolean) {
  if (isActive) {
    return 'text-primary-ink';
  }
  return 'text-muted-foreground';
}

function currentMarkOf(isActive: boolean) {
  if (isActive) {
    return 'page';
  }
  return undefined;
}

type PaneTabProps = {
  pane: Pane;
  isActive: boolean;
  onOpen: () => void;
};

function PaneTab({ pane, isActive, onOpen }: PaneTabProps) {
  const Icon = PANE_ICONS[pane];

  return (
    <button
      type='button'
      aria-current={currentMarkOf(isActive)}
      onClick={onOpen}
      className={cn(TAB, tabLookOf(isActive))}
    >
      <Icon />
      {pane}
    </button>
  );
}

type PaneBarProps = {
  value: Pane;
  onChange: (pane: Pane) => void;
};

export function PaneBar({ value, onChange }: PaneBarProps) {
  return (
    <nav
      aria-label='Views'
      className='bg-card hairline-t border-border flex shrink-0 gap-1 px-2 pt-1 pb-2 @3xl:hidden'
    >
      {PANES.map((pane) => (
        <PaneTab
          key={pane}
          pane={pane}
          isActive={pane === value}
          onOpen={() => onChange(pane)}
        />
      ))}
    </nav>
  );
}

'use client';

import { ChartBarIcon, SunIcon, TargetIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import { VIEWS, type View } from './model';

const TAB =
  'focus-visible:ring-ring/25 flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 rounded-md py-1.5 text-xs font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-5';

const VIEW_ICONS = {
  Day: SunIcon,
  Trends: ChartBarIcon,
  Goals: TargetIcon,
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

type ViewTabProps = {
  view: View;
  isActive: boolean;
  onOpen: () => void;
};

function ViewTab({ view, isActive, onOpen }: ViewTabProps) {
  const Icon = VIEW_ICONS[view];

  return (
    <button
      type='button'
      aria-current={currentMarkOf(isActive)}
      onClick={onOpen}
      className={cn(TAB, tabLookOf(isActive))}
    >
      <Icon />
      {view}
    </button>
  );
}

type ViewBarProps = {
  value: View;
  onChange: (view: View) => void;
};

export function ViewBar({ value, onChange }: ViewBarProps) {
  return (
    <nav
      aria-label='Views'
      className='bg-card hairline-t border-border flex shrink-0 gap-1 px-2 pt-1 pb-2 @3xl:hidden'
    >
      {VIEWS.map((view) => (
        <ViewTab
          key={view}
          view={view}
          isActive={view === value}
          onOpen={() => onChange(view)}
        />
      ))}
    </nav>
  );
}

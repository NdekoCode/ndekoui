'use client';

import { useState } from 'react';

import { FolderIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/registry/ndeko/ui/sidebar';

import { BottomBar } from './bottom-bar';
import type { Entry } from './data';
import { PAGE_ICONS } from './glyphs';
import {
  EMPTY_HINTS,
  entriesOf,
  FIRST_SHELL,
  openRoom,
  titleOf,
  toggleDone,
  workspaceOf,
  type ShellProps,
} from './model';
import { TopBar } from './top-bar';

const TITLE = 'truncate text-[13px] font-medium transition-colors duration-150';

function titleLookOf(isDone: boolean) {
  if (isDone) {
    return 'text-muted-foreground line-through';
  }
  return 'text-foreground';
}

type EntryRowProps = {
  entry: Entry;
  isDone: boolean;
  onToggle: () => void;
};

function EntryRow({ entry, isDone, onToggle }: EntryRowProps) {
  const isTask = entry.page === 'today';
  const EntryIcon = PAGE_ICONS[entry.page];

  return (
    <li className='hover:bg-foreground/[0.02] flex items-center gap-3 px-4 py-3 transition-colors duration-150'>
      {isTask && (
        <Checkbox
          checked={isDone}
          aria-label={`Done: ${entry.title}`}
          onCheckedChange={onToggle}
        />
      )}
      {!isTask && (
        <span
          aria-hidden='true'
          className='text-muted-foreground [&_svg]:size-4'
        >
          <EntryIcon />
        </span>
      )}
      <div className='min-w-0 flex-1'>
        <p className={cn(TITLE, titleLookOf(isDone))}>{entry.title}</p>
        <p className='text-muted-foreground truncate text-xs'>{entry.hint}</p>
      </div>
      <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
        {entry.meta}
      </span>
    </li>
  );
}

function Rooms({ shell, setShell }: ShellProps) {
  const { name, rooms } = workspaceOf(shell.workspaceId);
  const hasNoRoom = rooms.length === 0;

  return (
    <Sidebar label='Projects' width='14rem'>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{name}</SidebarGroupLabel>
          {hasNoRoom && (
            <p className='text-muted-foreground px-2 py-1 text-xs'>
              No project here yet.
            </p>
          )}
          <SidebarMenu>
            {rooms.map((room) => (
              <SidebarMenuItem key={room}>
                <SidebarMenuButton
                  isActive={shell.room === room}
                  onClick={() => setShell((now) => openRoom(now, room))}
                >
                  <FolderIcon />
                  <span className='min-w-0 flex-1 truncate'>{room}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

export default function AppShells08() {
  const [shell, setShell] = useState(FIRST_SHELL);
  const workspace = workspaceOf(shell.workspaceId);
  const entries = entriesOf(shell);
  const isEmpty = entries.length === 0;

  return (
    <div className='bg-background text-foreground h-dvh w-full overflow-hidden'>
      <SidebarProvider className='h-full flex-col'>
        <TopBar shell={shell} setShell={setShell} />
        <div className='flex min-h-0 flex-1'>
          <Rooms shell={shell} setShell={setShell} />
          <SidebarInset>
            <main className='mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col gap-4 overflow-y-auto px-4 py-6'>
              <div>
                <h1 className='text-xl font-semibold'>{titleOf(shell)}</h1>
                <p className='text-muted-foreground text-[13px]'>
                  {`${workspace.name}, ${workspace.plan}`}
                </p>
              </div>
              {isEmpty && (
                <EmptyState
                  title='Nothing here yet'
                  description={EMPTY_HINTS[shell.page]}
                />
              )}
              {!isEmpty && (
                <ul className='bg-card hairline-ring ring-border flex flex-col overflow-hidden rounded-xl py-1 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
                  {entries.map((entry) => (
                    <EntryRow
                      key={`${workspace.id}-${entry.title}`}
                      entry={entry}
                      isDone={shell.done.includes(entry.title)}
                      onToggle={() =>
                        setShell((now) => toggleDone(now, entry.title))
                      }
                    />
                  ))}
                </ul>
              )}
            </main>
          </SidebarInset>
        </div>
        <BottomBar shell={shell} setShell={setShell} />
      </SidebarProvider>
      <LiveRegion message={shell.spoken} />
    </div>
  );
}

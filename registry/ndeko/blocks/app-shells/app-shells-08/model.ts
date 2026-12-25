import type { Dispatch, SetStateAction } from 'react';

import { WORKSPACES, type Entry, type Page } from './data';

export const PAGES: readonly Page[] = [
  'today',
  'projects',
  'calendar',
  'people',
];

export const PAGE_LABELS: Record<Page, string> = {
  today: 'Today',
  projects: 'Projects',
  calendar: 'Calendar',
  people: 'People',
};

export const EMPTY_HINTS: Record<Page, string> = {
  today: 'Nothing is planned for the rest of the day.',
  projects: 'Projects you start in this workspace appear here.',
  calendar: 'Dates you add to this workspace appear here.',
  people: 'You are the only one in this workspace.',
};

export type Shell = {
  workspaceId: string;
  page: Page;
  done: readonly string[];
  room: string | null;
  spoken: string;
};

export type ShellProps = {
  shell: Shell;
  setShell: Dispatch<SetStateAction<Shell>>;
};

export const FIRST_SHELL: Shell = {
  workspaceId: WORKSPACES[0].id,
  page: 'today',
  done: ['Proof the catalog cover'],
  room: null,
  spoken: '',
};

export function workspaceOf(id: string) {
  const found = WORKSPACES.find((workspace) => workspace.id === id);
  return found ?? WORKSPACES[0];
}

export function changeWorkspace(shell: Shell, id: string): Shell {
  const { name } = workspaceOf(id);
  return {
    ...shell,
    workspaceId: id,
    page: 'today',
    room: null,
    spoken: `${name} is open`,
  };
}

export function openPage(shell: Shell, page: Page): Shell {
  return { ...shell, page, room: null };
}

export function openRoom(shell: Shell, room: string): Shell {
  return { ...shell, page: 'today', room };
}

export function titleOf(shell: Shell) {
  return shell.room ?? PAGE_LABELS[shell.page];
}

function isInRoom(entry: Entry, room: string | null) {
  if (room === null) {
    return true;
  }
  return entry.hint === room;
}

export function entriesOf(shell: Shell) {
  const { entries } = workspaceOf(shell.workspaceId);
  return entries.filter((entry) => {
    const isHere = entry.page === shell.page;
    return isHere && isInRoom(entry, shell.room);
  });
}

export function toggleDone(shell: Shell, title: string): Shell {
  if (shell.done.includes(title)) {
    const done = shell.done.filter((candidate) => candidate !== title);
    return { ...shell, done };
  }
  return { ...shell, done: [...shell.done, title] };
}

export function leftTodayOf(shell: Shell) {
  const { entries } = workspaceOf(shell.workspaceId);
  const left = entries.filter((entry) => {
    const isToday = entry.page === 'today';
    return isToday && !shell.done.includes(entry.title);
  });
  return left.length;
}

export function currentOf(isActive: boolean) {
  if (isActive) {
    return 'page';
  }
  return undefined;
}

import type { Dispatch, SetStateAction } from 'react';

import { PAGES, type Page } from './data';

export type Shell = {
  visits: readonly string[];
  place: number;
  pinned: readonly string[];
  isSearching: boolean;
  spoken: string;
};

export type ShellProps = {
  shell: Shell;
  setShell: Dispatch<SetStateAction<Shell>>;
};

export const FIRST_SHELL: Shell = {
  visits: ['home', 'recipes', 'soups', 'leek'],
  place: 3,
  pinned: ['breads', 'wedding'],
  isSearching: false,
  spoken: '',
};

export const ROOT_PAGES = PAGES.filter((page) => page.parent === undefined);

export function pageOf(id: string) {
  const found = PAGES.find((page) => page.id === id);
  return found ?? PAGES[0];
}

export function childrenOf(id: string) {
  return PAGES.filter((page) => page.parent === id);
}

export function trailOf(page: Page): Page[] {
  if (page.parent === undefined) {
    return [page];
  }
  const parent = pageOf(page.parent);
  return [...trailOf(parent), page];
}

export function pathTextOf(page: Page) {
  const labels = trailOf(page).map((step) => step.label);
  return labels.join(', ');
}

export function currentPageOf(shell: Shell) {
  return pageOf(shell.visits[shell.place]);
}

export function isInside(shell: Shell, id: string) {
  const trail = trailOf(currentPageOf(shell));
  return trail.some((page) => page.id === id);
}

export function openPage(shell: Shell, id: string): Shell {
  const isHere = currentPageOf(shell).id === id;
  if (isHere) {
    return { ...shell, isSearching: false };
  }
  const visited = shell.visits.slice(0, shell.place + 1);
  const visits = [...visited, id];
  const place = visits.length - 1;
  return { ...shell, visits, place, isSearching: false };
}

export function canGoBack(shell: Shell) {
  return shell.place > 0;
}

export function canGoForward(shell: Shell) {
  return shell.place + 1 < shell.visits.length;
}

export function goBack(shell: Shell): Shell {
  const place = Math.max(shell.place - 1, 0);
  return { ...shell, place };
}

export function goForward(shell: Shell): Shell {
  if (!canGoForward(shell)) {
    return shell;
  }
  return { ...shell, place: shell.place + 1 };
}

export function isPinned(shell: Shell) {
  const { id } = currentPageOf(shell);
  return shell.pinned.includes(id);
}

export function togglePin(shell: Shell, id: string): Shell {
  const { label } = pageOf(id);
  if (shell.pinned.includes(id)) {
    const pinned = shell.pinned.filter((candidate) => candidate !== id);
    const spoken = `${label} removed from the pinned pages`;
    return { ...shell, pinned, spoken };
  }
  const pinned = [...shell.pinned, id];
  return { ...shell, pinned, spoken: `${label} pinned` };
}

export function setSearching(shell: Shell, isSearching: boolean): Shell {
  return { ...shell, isSearching };
}

export function toggleSearch(shell: Shell): Shell {
  return setSearching(shell, !shell.isSearching);
}

export function pinLabelOf(isPagePinned: boolean) {
  if (isPagePinned) {
    return 'Unpin this page';
  }
  return 'Pin this page';
}

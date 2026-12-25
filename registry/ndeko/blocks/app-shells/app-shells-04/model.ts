import type { Dispatch, SetStateAction } from 'react';

import { FIRST_ITEMS, type DeskItem } from './data';

export type Area = 'inbox' | 'customers' | 'reports';

export type View =
  | 'unassigned'
  | 'mine'
  | 'waiting'
  | 'solved'
  | 'active'
  | 'trials'
  | 'renewals'
  | 'weekly'
  | 'monthly';

type AreaInfo = {
  label: string;
  hint: string;
  views: readonly View[];
};

export const AREAS: readonly Area[] = ['inbox', 'customers', 'reports'];

export const AREA_INFO: Record<Area, AreaInfo> = {
  inbox: {
    label: 'Inbox',
    hint: 'Questions waiting for the team',
    views: ['unassigned', 'mine', 'waiting', 'solved'],
  },
  customers: {
    label: 'Customers',
    hint: 'Who writes to you, and why',
    views: ['active', 'trials', 'renewals'],
  },
  reports: {
    label: 'Reports',
    hint: 'Sent to the team every week',
    views: ['weekly', 'monthly'],
  },
};

export const VIEW_LABELS: Record<View, string> = {
  unassigned: 'Unassigned',
  mine: 'Assigned to me',
  waiting: 'Waiting for a reply',
  solved: 'Solved',
  active: 'Active',
  trials: 'On trial',
  renewals: 'Renewing soon',
  weekly: 'Weekly',
  monthly: 'Monthly',
};

type Step = {
  label: string;
  target: View;
};

export const STEPS: Partial<Record<View, Step>> = {
  unassigned: { label: 'Take it', target: 'mine' },
  mine: { label: 'Mark solved', target: 'solved' },
  waiting: { label: 'Mark solved', target: 'solved' },
  solved: { label: 'Reopen', target: 'mine' },
};

export type Desk = {
  area: Area;
  openViews: Record<Area, View>;
  query: string;
  items: readonly DeskItem[];
  spoken: string;
};

export type DeskProps = {
  desk: Desk;
  setDesk: Dispatch<SetStateAction<Desk>>;
};

export const FIRST_DESK: Desk = {
  area: 'inbox',
  openViews: { inbox: 'unassigned', customers: 'active', reports: 'weekly' },
  query: '',
  items: FIRST_ITEMS,
  spoken: '',
};

export function viewOf(desk: Desk) {
  return desk.openViews[desk.area];
}

export function openArea(desk: Desk, area: Area): Desk {
  return { ...desk, area, query: '' };
}

export function openView(desk: Desk, view: View): Desk {
  const openViews = { ...desk.openViews, [desk.area]: view };
  return { ...desk, openViews, query: '' };
}

export function changeQuery(desk: Desk, query: string): Desk {
  return { ...desk, query };
}

export function countOf(desk: Desk, view: View) {
  return desk.items.filter((item) => item.view === view).length;
}

function matches(item: DeskItem, wanted: string) {
  const isInTitle = item.title.toLowerCase().includes(wanted);
  const isInPerson = item.person.toLowerCase().includes(wanted);
  return isInTitle || isInPerson;
}

export function shownItemsOf(desk: Desk) {
  const view = viewOf(desk);
  const wanted = desk.query.trim().toLowerCase();
  return desk.items.filter((item) => {
    const isHere = item.view === view;
    return isHere && matches(item, wanted);
  });
}

export function moveOn(desk: Desk, id: number): Desk {
  const moved = desk.items.find((item) => item.id === id);
  const step = moved && STEPS[moved.view];
  if (!step) {
    return desk;
  }
  const items = desk.items.map((item) => {
    if (item.id !== id) {
      return item;
    }
    return { ...item, view: step.target };
  });
  const spoken = `${moved.title} is now in ${VIEW_LABELS[step.target]}`;
  return { ...desk, items, spoken };
}

export function countTextOf(count: number) {
  if (count === 1) {
    return '1 item';
  }
  return `${count} items`;
}

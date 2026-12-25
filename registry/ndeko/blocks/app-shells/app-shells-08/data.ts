export type Page = 'today' | 'projects' | 'calendar' | 'people';

export type Entry = {
  page: Page;
  title: string;
  hint: string;
  meta: string;
};

export type Workspace = {
  id: string;
  name: string;
  plan: string;
  rooms: readonly string[];
  entries: readonly Entry[];
};

export const WORKSPACES: readonly Workspace[] = [
  {
    id: 'northlight',
    name: 'Northlight Studio',
    plan: '12 people',
    rooms: ['Winter catalog', 'Gallery site', 'Type library', 'Studio shelf'],
    entries: [
      {
        page: 'today',
        title: 'Proof the catalog cover',
        hint: 'Winter catalog',
        meta: '10:00',
      },
      {
        page: 'today',
        title: 'Call with the printer',
        hint: 'Winter catalog',
        meta: '11:30',
      },
      {
        page: 'today',
        title: 'Choose the gallery photos',
        hint: 'Gallery site',
        meta: '15:00',
      },
      {
        page: 'projects',
        title: 'Winter catalog',
        hint: 'Goes to print on 12 January',
        meta: '18 tasks',
      },
      {
        page: 'projects',
        title: 'Gallery site',
        hint: 'Second round of drawings',
        meta: '7 tasks',
      },
      {
        page: 'projects',
        title: 'Type library',
        hint: 'Paused until February',
        meta: '3 tasks',
      },
      {
        page: 'calendar',
        title: 'Print check',
        hint: 'Warehouse, with Odile',
        meta: 'Mon 28',
      },
      {
        page: 'calendar',
        title: 'Gallery opening',
        hint: 'Everyone',
        meta: 'Thu 31',
      },
      {
        page: 'people',
        title: 'Odile Brennan',
        hint: 'Print and paper',
        meta: 'Here',
      },
      {
        page: 'people',
        title: 'Samir Kowal',
        hint: 'Photography',
        meta: 'Away',
      },
      { page: 'people', title: 'June Adeyemi', hint: 'Layouts', meta: 'Here' },
    ],
  },
  {
    id: 'copperline',
    name: 'Copperline Events',
    plan: '5 people',
    rooms: ['Harvest dinner', 'Rooftop concert'],
    entries: [
      {
        page: 'today',
        title: 'Confirm 60 chairs',
        hint: 'Harvest dinner',
        meta: '9:00',
      },
      {
        page: 'today',
        title: 'Send the stage plan',
        hint: 'Rooftop concert',
        meta: '13:00',
      },
      {
        page: 'projects',
        title: 'Harvest dinner',
        hint: 'In 9 days',
        meta: '11 tasks',
      },
      {
        page: 'projects',
        title: 'Rooftop concert',
        hint: 'Waiting for a permit',
        meta: '5 tasks',
      },
      {
        page: 'calendar',
        title: 'Sound check',
        hint: 'Rooftop concert',
        meta: 'Tue 29',
      },
      { page: 'people', title: 'Ines Falk', hint: 'Venues', meta: 'Here' },
      { page: 'people', title: 'Theo Marsh', hint: 'Stage', meta: 'Here' },
    ],
  },
  {
    id: 'own',
    name: 'Personal',
    plan: 'Only you',
    rooms: [],
    entries: [
      { page: 'today', title: 'Water the fern', hint: 'Home', meta: 'Evening' },
    ],
  },
];

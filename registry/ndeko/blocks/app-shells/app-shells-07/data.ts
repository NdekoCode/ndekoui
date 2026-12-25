export type Dock = {
  id: number;
  name: string;
  street: string;
  x: number;
  y: number;
  bikes: number;
  slots: number;
};

export const DOCKS: readonly Dock[] = [
  {
    id: 1,
    name: 'Mill Bridge',
    street: '2 Weir Street',
    x: 72,
    y: 34,
    bikes: 7,
    slots: 5,
  },
  {
    id: 2,
    name: 'Old Market',
    street: 'Market Square',
    x: 96,
    y: 48,
    bikes: 0,
    slots: 14,
  },
  {
    id: 3,
    name: 'Library',
    street: '18 Alder Road',
    x: 58,
    y: 58,
    bikes: 4,
    slots: 6,
  },
  {
    id: 4,
    name: 'North Station',
    street: 'Platform side',
    x: 104,
    y: 18,
    bikes: 11,
    slots: 1,
  },
  {
    id: 5,
    name: 'Swimming Hall',
    street: '7 Basin Lane',
    x: 124,
    y: 62,
    bikes: 2,
    slots: 10,
  },
  {
    id: 6,
    name: 'Botanic Gate',
    street: 'Garden Walk',
    x: 40,
    y: 26,
    bikes: 9,
    slots: 0,
  },
  {
    id: 7,
    name: 'Harbor Steps',
    street: 'Quay 4',
    x: 132,
    y: 36,
    bikes: 6,
    slots: 6,
  },
  {
    id: 8,
    name: 'Tannery Yard',
    street: '31 Curtis Row',
    x: 86,
    y: 76,
    bikes: 0,
    slots: 9,
  },
  {
    id: 9,
    name: 'College Lawn',
    street: 'Founders Way',
    x: 46,
    y: 80,
    bikes: 5,
    slots: 7,
  },
];

export const RIVER =
  'M-10 44 C 24 40 40 46 62 44 S 104 30 122 48 S 156 58 172 52';

export const STREETS =
  'M20 -10 L52 110 M84 -10 L78 110 M112 -10 L108 110 M146 -10 L138 110 M-10 18 L170 14 M-10 62 L170 66 M-10 86 L170 88';

export const PARKS = [
  { x: 26, y: 14, width: 24, height: 22 },
  { x: 112, y: 68, width: 22, height: 16 },
  { x: 36, y: 70, width: 26, height: 14 },
];

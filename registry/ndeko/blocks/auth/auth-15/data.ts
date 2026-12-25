export const PRODUCT_NAME = 'Tarnfell';

export const PREVIEW_CODE = '7316';

export const CODE_LENGTH = 4;

export const CHECK_MS = 800;

export const WALKS = [
  { name: 'Heron loop', line: '4 km, mostly flat' },
  { name: 'Quarry stairs', line: '2 km, steep' },
  { name: 'Old rail path', line: '9 km, shaded' },
];

export type Screen = 'welcome' | 'account' | 'code';

export const SCREENS: { value: Screen; label: string }[] = [
  { value: 'welcome', label: 'Welcome' },
  { value: 'account', label: 'Account' },
  { value: 'code', label: 'Code' },
];

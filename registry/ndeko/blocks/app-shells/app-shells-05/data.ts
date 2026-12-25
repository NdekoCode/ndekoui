export type Line = {
  title: string;
  hint: string;
  meta: string;
};

export type Page = {
  id: string;
  label: string;
  parent?: string;
  summary: string;
  lines: readonly Line[];
};

export const SHOP = 'Fennel Kitchen';

export const PAGES: readonly Page[] = [
  {
    id: 'home',
    label: 'Home',
    summary: 'What the kitchen does today.',
    lines: [
      { title: 'Taste the winter soup', hint: 'Rosa Lindgren', meta: '10:00' },
      { title: 'Count the flour', hint: 'Ade Bauer', meta: '14:00' },
      { title: 'Send the menu to print', hint: 'You', meta: '16:30' },
    ],
  },
  {
    id: 'recipes',
    label: 'Recipes',
    summary: 'Every dish, with its card and its cost.',
    lines: [],
  },
  {
    id: 'soups',
    label: 'Soups',
    parent: 'recipes',
    summary: 'Three on the menu, one being tested.',
    lines: [],
  },
  {
    id: 'leek',
    label: 'Leek and barley',
    parent: 'soups',
    summary: 'Serves 40, keeps three days in the cold room.',
    lines: [
      { title: 'Leeks', hint: 'Sliced thin, washed twice', meta: '4 kg' },
      { title: 'Pearl barley', hint: 'Soaked overnight', meta: '1.5 kg' },
      { title: 'Stock', hint: 'Vegetable, from Monday', meta: '12 l' },
    ],
  },
  {
    id: 'squash',
    label: 'Roast squash',
    parent: 'soups',
    summary: 'Being tested, not on the menu yet.',
    lines: [
      { title: 'Squash', hint: 'Roasted with the skin', meta: '6 kg' },
      { title: 'Sage butter', hint: 'To finish each bowl', meta: '300 g' },
    ],
  },
  {
    id: 'breads',
    label: 'Breads',
    parent: 'recipes',
    summary: 'Baked before six, sold until noon.',
    lines: [
      { title: 'Rye loaf', hint: 'Two day starter', meta: '24 a day' },
      {
        title: 'Seeded rolls',
        hint: 'Shaped the evening before',
        meta: '90 a day',
      },
    ],
  },
  {
    id: 'suppliers',
    label: 'Suppliers',
    summary: 'Who brings what, and on which day.',
    lines: [],
  },
  {
    id: 'mill',
    label: 'Hollow Mill',
    parent: 'suppliers',
    summary: 'Flour and grain, every Tuesday.',
    lines: [
      { title: 'Rye flour', hint: 'Next delivery on Tuesday', meta: '50 kg' },
      {
        title: 'Pearl barley',
        hint: 'Next delivery on Tuesday',
        meta: '10 kg',
      },
    ],
  },
  {
    id: 'garden',
    label: 'Low Garden',
    parent: 'suppliers',
    summary: 'Vegetables, three mornings a week.',
    lines: [
      { title: 'Leeks', hint: 'Picked the same morning', meta: '12 kg' },
      { title: 'Squash', hint: 'Stored since October', meta: '20 kg' },
    ],
  },
  {
    id: 'team',
    label: 'Team',
    summary: 'Who is in the kitchen this week.',
    lines: [
      { title: 'Rosa Lindgren', hint: 'Soups and stocks', meta: '5 days' },
      { title: 'Ade Bauer', hint: 'Breads', meta: '4 days' },
      { title: 'Milo Castell', hint: 'Service', meta: '3 days' },
    ],
  },
  {
    id: 'orders',
    label: 'Orders',
    summary: 'Large orders to prepare ahead.',
    lines: [],
  },
  {
    id: 'wedding',
    label: 'Quarry wedding',
    parent: 'orders',
    summary: 'Lunch for 80 on 9 January.',
    lines: [
      { title: 'Leek and barley', hint: 'Two pots', meta: '80 bowls' },
      { title: 'Seeded rolls', hint: 'Two for each guest', meta: '160' },
    ],
  },
  {
    id: 'school',
    label: 'Birch School',
    parent: 'orders',
    summary: 'Soup every Thursday.',
    lines: [{ title: 'Soup of the week', hint: 'No nuts', meta: '60 bowls' }],
  },
  {
    id: 'settings',
    label: 'Settings',
    summary: 'How the kitchen is set up.',
    lines: [
      { title: 'Units', hint: 'Kilos and litres', meta: 'Metric' },
      { title: 'Prep day', hint: 'Shown first in the week', meta: 'Monday' },
    ],
  },
];

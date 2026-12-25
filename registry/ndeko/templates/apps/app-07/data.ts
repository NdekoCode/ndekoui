import type { FileItem, Kind } from './model';

export const STORAGE_KB = 15_000_000;

export const HOME = 0;

type Arrival = {
  name: string;
  kind: Kind;
  size: number;
};

export const ARRIVALS: Arrival[] = [
  { name: 'Orchard at dusk.jpg', kind: 'image', size: 8_400 },
  { name: 'Interview with Hanne.m4a', kind: 'audio', size: 21_600 },
  { name: 'Budget draft.xlsx', kind: 'sheet', size: 640 },
];

function folder(
  id: number,
  parent: number,
  name: string,
  changed: string
): FileItem {
  return {
    id,
    parent,
    name,
    kind: 'folder',
    size: 0,
    changed,
    excerpt: '',
    isStarred: false,
  };
}

function file(
  id: number,
  parent: number,
  name: string,
  kind: Kind,
  size: number,
  changed: string
): FileItem {
  return { ...folder(id, parent, name, changed), kind, size };
}

function starred(item: FileItem): FileItem {
  return { ...item, isStarred: true };
}

function written(item: FileItem, excerpt: string): FileItem {
  return { ...item, excerpt };
}

export const FIRST_ITEMS: FileItem[] = [
  folder(1, HOME, 'Orchard film', 'Today'),
  folder(2, HOME, 'Workshops', 'Yesterday'),
  folder(3, HOME, 'Invoices', '12 Nov'),
  folder(4, 1, 'Stills', 'Today'),
  folder(5, 1, 'Sound', 'Yesterday'),
  folder(6, 2, 'Handouts', '9 Nov'),
  starred(
    written(
      file(10, HOME, 'Reading list.txt', 'document', 12, 'Today'),
      'Books to borrow before winter. Start with the two on pruning, then the field guide to old apple varieties.'
    )
  ),
  file(11, HOME, 'Barn from the north.jpg', 'image', 6_200, 'Yesterday'),
  file(12, HOME, 'Seed orders.xlsx', 'sheet', 420, '14 Nov'),
  file(13, HOME, 'Welcome message.m4a', 'audio', 3_100, '10 Nov'),
  starred(
    written(
      file(20, 1, 'Shooting plan.pdf', 'document', 1_900, 'Today'),
      'Day one starts in the lower orchard at first light. Hanne speaks first, then we walk up to the press house.'
    )
  ),
  file(21, 1, 'Rough cut.mp4', 'video', 2_840_000, 'Today'),
  file(22, 1, 'Opening shot.mp4', 'video', 960_000, 'Yesterday'),
  starred(file(30, 4, 'Ladder and light.jpg', 'image', 9_800, 'Today')),
  file(31, 4, 'Press house.jpg', 'image', 7_300, 'Today'),
  file(32, 4, 'First apples.jpg', 'image', 8_900, 'Yesterday'),
  file(33, 4, 'Hands at work.jpg', 'image', 7_700, 'Yesterday'),
  file(34, 4, 'Fog on the lower field.jpg', 'image', 6_900, '13 Nov'),
  file(40, 5, 'Wind in the leaves.wav', 'audio', 184_000, 'Yesterday'),
  file(41, 5, 'The old press.wav', 'audio', 232_000, '11 Nov'),
  written(
    file(50, 2, 'Grafting day outline.docx', 'document', 88, 'Yesterday'),
    'Ten people at most. Bring gloves and a sharp knife. We finish with soup in the barn.'
  ),
  file(51, 2, 'Sign ups.xlsx', 'sheet', 96, '9 Nov'),
  written(
    file(60, 6, 'Pruning in five steps.pdf', 'document', 2_400, '9 Nov'),
    'Look at the whole tree first. Take out what is dead, then what crosses, and stop earlier than you think.'
  ),
  written(
    file(70, 3, 'Invoice 0214.pdf', 'document', 140, '12 Nov'),
    'Two workshops in October, paid by transfer. An illustrative invoice.'
  ),
  written(
    file(71, 3, 'Invoice 0215.pdf', 'document', 138, '12 Nov'),
    'Forty saplings delivered to the school garden. An illustrative invoice.'
  ),
];

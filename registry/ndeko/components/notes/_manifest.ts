import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'notes-01',
    source: 'ndeko',
    title: 'List with search and preview',
    description:
      'The search marks its matches in the list and in the note, and the arrow keys move through the results.',
  },
  {
    name: 'notes-02',
    source: 'ndeko',
    title: 'Sticky notes board',
    description:
      'Notes dragged with the pointer or the arrow keys, five colors, and an undo after a removal.',
  },
  {
    name: 'notes-03',
    source: 'ndeko',
    title: 'Note editor',
    description:
      'Headings, lists, quotes and checkboxes from a toolbar, from shortcuts or from signs typed at the start of a line.',
  },
  {
    name: 'notes-04',
    source: 'ndeko',
    title: 'Checklist note',
    description:
      'Items edited in place, a progress bar, and the finished ones folded at the bottom.',
  },
  {
    name: 'notes-05',
    source: 'ndeko',
    title: 'Tags and filters',
    description:
      'Notes filtered by any or all of the chosen tags, with the tags changed from the card.',
  },
  {
    name: 'notes-06',
    source: 'ndeko',
    title: 'Quick capture',
    description:
      'Tags and days found in the text while it is written, then kept with the note in the inbox.',
  },
  {
    name: 'notes-07',
    source: 'ndeko',
    title: 'Pinned grid',
    description:
      'Up to three notes pinned at the top, with a clear answer when the limit is reached.',
  },
  {
    name: 'notes-08',
    source: 'ndeko',
    title: 'Version history',
    description:
      'Added and removed words between two versions, and an older version restored with one press.',
  },
  {
    name: 'notes-09',
    source: 'ndeko',
    title: 'Linked notes',
    description:
      'Links between notes, the notes that link back, and mentions turned into links.',
  },
  {
    name: 'notes-10',
    source: 'ndeko',
    title: 'Share with roles',
    description:
      'People invited with a role, access removed or given back, and a link for everybody else.',
  },
];

import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'editor-01',
    source: 'ndeko',
    title: 'Floating toolbar',
    description:
      'Rich text with a toolbar that opens above the selection and answers the keyboard shortcuts.',
  },
  {
    name: 'editor-02',
    source: 'ndeko',
    title: 'Slash menu',
    description:
      'A slash on an empty line opens the list of blocks, filtered while the name is typed.',
  },
  {
    name: 'editor-03',
    source: 'ndeko',
    title: 'Markdown and preview',
    description:
      'The source beside its preview, with marks, links and lists added from the toolbar.',
  },
  {
    name: 'editor-04',
    source: 'ndeko',
    title: 'Code editor',
    description:
      'Files in tabs, line numbers, colored code, kept indentation and a mark on unsaved files.',
  },
  {
    name: 'editor-05',
    source: 'ndeko',
    title: 'Comments beside the text',
    description:
      'A sentence opens its discussion, with replies, resolved threads and a new comment anywhere.',
  },
  {
    name: 'editor-06',
    source: 'ndeko',
    title: 'Suggested changes',
    description:
      'Additions and removals inside the text, accepted or refused one by one or together, with undo.',
  },
  {
    name: 'editor-07',
    source: 'ndeko',
    title: 'Mentions and links',
    description:
      'People suggested after an at sign, and popovers that show a person or edit a link.',
  },
  {
    name: 'editor-08',
    source: 'ndeko',
    title: 'Outline and reading time',
    description:
      'An outline that follows the scroll, with the time each part takes and the time left.',
  },
];

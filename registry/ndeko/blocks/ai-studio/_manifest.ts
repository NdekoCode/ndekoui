import type { BlockManifest } from '@/registry/ndeko/blocks/types';

export const manifest: BlockManifest = [
  {
    name: 'ai-studio-block-01',
    title: 'Playground page',
    description:
      'Saved prompts, an editor, the settings and every run you can go back to.',
    files: ['index.tsx', 'controls.tsx', 'data.ts', 'panel.tsx'],
    previewHeight: 900,
  },
  {
    name: 'ai-studio-block-02',
    title: 'Evaluation dashboard',
    description:
      'Cases passed run after run, what each change fixed or broke, and the failures to read.',
    files: ['index.tsx', 'data.ts', 'panel.tsx', 'trend.tsx'],
    previewHeight: 1080,
  },
  {
    name: 'ai-studio-block-03',
    title: 'Image studio',
    description:
      'Describe a picture, draw four, keep the good ones and vary the best.',
    files: ['index.tsx', 'data.ts', 'detail.tsx', 'panel.tsx', 'picture.tsx'],
    previewHeight: 980,
  },
  {
    name: 'ai-studio-block-04',
    title: 'Knowledge base manager',
    description:
      'Sources to add, read again and switch off, beside a question that tests them.',
    files: ['index.tsx', 'data.ts', 'panel.tsx', 'search-test.tsx'],
    previewHeight: 900,
  },
];

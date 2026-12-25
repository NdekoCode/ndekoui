import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'ai-studio-01',
    source: 'ndeko',
    title: 'Prompt playground',
    description:
      'Two models answer the same prompt side by side, with a temperature and a longest reply to set.',
  },
  {
    name: 'ai-studio-02',
    source: 'ndeko',
    title: 'Compare models',
    description:
      'Set your monthly traffic and read what each model would cost and which ones fit.',
  },
  {
    name: 'ai-studio-03',
    source: 'ndeko',
    title: 'Prompt versions',
    description:
      'Every saved version of a prompt, with the words that changed and a way to restore one.',
  },
  {
    name: 'ai-studio-04',
    source: 'ndeko',
    title: 'Label the examples',
    description:
      'Sort examples one by one with the keyboard, undo a mistake and filter by label.',
  },
  {
    name: 'ai-studio-05',
    source: 'ndeko',
    title: 'Evaluation run',
    description:
      'Cases pass or fail one after the other, and each failure opens on what was expected.',
  },
  {
    name: 'ai-studio-06',
    source: 'ndeko',
    title: 'Fine-tune job',
    description:
      'A training job with its loss curve, a pause and the checkpoints you can keep.',
  },
  {
    name: 'ai-studio-07',
    source: 'ndeko',
    title: 'Picture variations',
    description:
      'A grid of pictures drawn from a seed, where you lock the good ones and vary the rest.',
  },
  {
    name: 'ai-studio-08',
    source: 'ndeko',
    title: 'Repaint a picture',
    description:
      'Paint over a part of the picture, describe the change and compare before and after.',
  },
  {
    name: 'ai-studio-09',
    source: 'ndeko',
    title: 'Read a text aloud',
    description:
      'Pick a voice and a speed, then follow the words as they are read.',
  },
  {
    name: 'ai-studio-10',
    source: 'ndeko',
    title: 'Correct the speakers',
    description:
      'A transcript where you rename speakers and give a line to the right person.',
  },
  {
    name: 'ai-studio-11',
    source: 'ndeko',
    title: 'Retrieval inspector',
    description:
      'The passages a question finds, their scores and the exact text the model receives.',
  },
  {
    name: 'ai-studio-12',
    source: 'ndeko',
    title: 'Token counter',
    description:
      'Your text cut into coloured pieces, with their number, their cost and the room left.',
  },
  {
    name: 'ai-studio-13',
    source: 'ndeko',
    title: 'System prompt builder',
    description:
      'Blocks to write, order and switch off, beside the prompt they make together.',
  },
  {
    name: 'ai-studio-14',
    source: 'ndeko',
    title: 'Guardrails with a test',
    description:
      'Rules that stop, hide or cut a reply, tried at once on a text of your own.',
  },
  {
    name: 'ai-studio-15',
    source: 'ndeko',
    title: 'Usage and budget',
    description:
      'A monthly budget with its alerts, and the day each one goes out.',
  },
  {
    name: 'ai-studio-16',
    source: 'ndeko',
    title: 'Model router',
    description:
      'Rules read from the top send each request to a model, with a test to see which one wins.',
  },
  {
    name: 'ai-studio-17',
    source: 'ndeko',
    title: 'Shape of the reply',
    description:
      'Describe the fields you expect and check three replies against them.',
  },
  {
    name: 'ai-studio-18',
    source: 'ndeko',
    title: 'Live log',
    description:
      'Lines arrive while you read, with a pause, a level filter and a search.',
  },
];

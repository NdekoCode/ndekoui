import { BASE_UI, primitive, type RegistryItemDefinition } from './item-kit';

const AI = ['primitives', 'ai'];

export const aiFoundationItems: RegistryItemDefinition[] = [
  {
    name: 'motion-presets',
    type: 'registry:lib',
    title: 'Motion presets',
    description:
      'The easings, springs and presence presets the AI pieces share, each with its reduced-motion fallback.',
    files: [
      { path: 'registry/ndeko/lib/motion-presets.ts', type: 'registry:lib' },
    ],
    dependencies: ['motion'],
    categories: ['foundations'],
  },
  {
    name: 'demonstration',
    type: 'registry:lib',
    title: 'Demonstration',
    description:
      'What a piece needs to show itself: a press that reads from across the page, typed text key by key, and a status that stays silent until a person takes over.',
    files: [
      { path: 'registry/ndeko/lib/demonstration.ts', type: 'registry:lib' },
    ],
    categories: ['foundations'],
  },
  {
    name: 'run-session',
    type: 'registry:lib',
    title: 'Run session',
    description:
      'Plays the events of an agent run as a scripted session: batches that land together, times stamped as a backend would stream them, and the state a script ends on for reduced motion.',
    files: [
      { path: 'registry/ndeko/lib/run-session.ts', type: 'registry:lib' },
    ],
    categories: ['foundations'],
  },
  {
    name: 'hatch',
    type: 'registry:lib',
    title: 'Hatch',
    description:
      'A diagonal hatch in any colour, for reserved space and failed bars.',
    files: [{ path: 'registry/ndeko/lib/hatch.ts', type: 'registry:lib' }],
    categories: ['foundations'],
  },
  {
    name: 'speech-envelope',
    type: 'registry:lib',
    title: 'Speech envelope',
    description:
      'A simulated voice level that rises and falls like speech, the same for the same time and seed.',
    files: [
      { path: 'registry/ndeko/lib/speech-envelope.ts', type: 'registry:lib' },
    ],
    categories: ['foundations'],
  },
  {
    name: 'media-clock',
    type: 'registry:lib',
    title: 'Media clock',
    description:
      'Recording and playback times written as 0:07 and read aloud as 7 seconds.',
    files: [
      { path: 'registry/ndeko/lib/media-clock.ts', type: 'registry:lib' },
    ],
    categories: ['foundations'],
  },
  {
    name: 'words',
    type: 'registry:lib',
    title: 'Words',
    description:
      'Counted nouns such as 1 file and 3 files, the words of a phrase, the space before a word, and a word added to a text typed so far.',
    files: [{ path: 'registry/ndeko/lib/words.ts', type: 'registry:lib' }],
    categories: ['foundations'],
  },
];

export const aiItems: RegistryItemDefinition[] = [
  primitive(
    'copy-button',
    'Copy Button',
    'Copies a text and turns into a check for a moment.',
    {
      dependencies: ['motion'],
      registryDependencies: ['icons', 'button', 'chat-motion', 'use-timeouts'],
      categories: AI,
    }
  ),
  primitive(
    'morph-button',
    'Morph Button',
    'A button whose label morphs from the action to its work and to its result.',
    {
      dependencies: ['motion'],
      registryDependencies: ['icons', 'button', 'animated-size'],
      categories: AI,
    }
  ),
  primitive(
    'live-region',
    'Live Region',
    'A polite, visually hidden line that tells screen readers what just changed.',
    { categories: AI }
  ),
  primitive(
    'live-duration',
    'Live Duration',
    'A duration that ticks while its work runs and freezes when it ends, re-rendering only itself.',
    {
      registryDependencies: ['agent-run', 'use-agent-run'],
      categories: AI,
    }
  ),
  primitive(
    'segments',
    'Segments',
    'A segmented switch whose thumb travels to the picked option.',
    {
      dependencies: [BASE_UI],
      registryDependencies: ['toggle-group'],
      categories: AI,
    }
  ),
  primitive(
    'json-view',
    'JSON View',
    'Arguments and results shown as small highlighted JSON.',
    { categories: AI }
  ),
  primitive(
    'call-status',
    'Call Status',
    'The mark of a tool call (queued, running, waiting, done, failed) that swaps when the state changes.',
    {
      dependencies: ['motion'],
      registryDependencies: ['agent-run', 'icons', 'chat-motion'],
      categories: AI,
    }
  ),
  primitive(
    'replay-button',
    'Replay Button',
    'A Replay button that rises in once a demo run has ended.',
    {
      dependencies: ['motion'],
      registryDependencies: ['icons', 'button', 'motion-presets'],
      categories: AI,
    }
  ),
  primitive(
    'timer-ring',
    'Timer Ring',
    'A small ring that fills or empties over a set time, inline or around a button.',
    { categories: AI }
  ),
  primitive(
    'level-bars',
    'Level Bars',
    'Bars that rise and fall with a voice while someone speaks and settle when it goes quiet.',
    {
      dependencies: ['motion'],
      registryDependencies: ['speech-envelope'],
      categories: AI,
    }
  ),
  primitive(
    'settle',
    'Settle',
    'The parts of a piece arrive in order the first time it is seen, each sharpening and rising into place.',
    { dependencies: ['motion'], categories: AI }
  ),
  primitive(
    'brand-tile',
    'Brand Tile',
    'The mark of a known product on a key cap tile, so marks of every shape sit in the same square.',
    { registryDependencies: ['brand-logos'], categories: AI }
  ),
  primitive(
    'letter-tile',
    'Letter Tile',
    'A letter on a tile for a lettered choice or a product whose mark cannot be shown, tinted by a series colour or left neutral.',
    { registryDependencies: ['agent-run'], categories: AI }
  ),
  primitive(
    'streamed-text',
    'Streamed Text',
    'Text that arrives word by word with a soft fade: a word that waits keeps its place without ink, so nothing under the paragraph moves, and only the text re-renders.',
    { categories: AI }
  ),
  primitive(
    'drawn-check',
    'Drawn Check',
    'A check on a small chip that draws its stroke when it lands, after a short pop, and leaves faster than it came; reduced motion shows it drawn.',
    { dependencies: ['motion'], categories: AI }
  ),
  primitive(
    'inline-sheet',
    'Inline Sheet',
    'A sheet from the bottom or the start, or a centred dialog, drawn inside its container instead of over the page: a backdrop and Escape close it, and a bottom sheet can be pulled down by its grip.',
    { categories: AI }
  ),
];

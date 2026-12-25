import type { RegistryItemDefinition } from './item-kit';

export const appItems: RegistryItemDefinition[] = [
  {
    name: 'address-text',
    type: 'registry:ui',
    title: 'Address text',
    description:
      'A long address shortened in the middle, with a copy button and the full text on focus.',
    files: [
      { path: 'registry/ndeko/ui/address-text.tsx', type: 'registry:ui' },
    ],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'amount-input',
    type: 'registry:ui',
    title: 'Amount input',
    description:
      'A large amount field that shrinks to fit, switches between token and dollars, and limits the decimals.',
    files: [
      { path: 'registry/ndeko/ui/amount-input.tsx', type: 'registry:ui' },
    ],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'audio-player',
    type: 'registry:ui',
    title: 'Audio player',
    description:
      'The parts of an audio player around one audio element: play, seek, volume, speed and keyboard shortcuts.',
    files: [
      { path: 'registry/ndeko/ui/audio-player.tsx', type: 'registry:ui' },
    ],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'auth-card',
    type: 'registry:ui',
    title: 'Auth card',
    description:
      'The card of a sign in screen, with its mark, its title, its submit button and the messages under a field.',
    files: [{ path: 'registry/ndeko/ui/auth-card.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'avatar-art',
    type: 'registry:ui',
    title: 'Avatar art',
    description:
      'Generated avatars in pure SVG, the same for the same seed, in six styles from faces to pixels.',
    files: [{ path: 'registry/ndeko/ui/avatar-art.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'candle-chart',
    type: 'registry:ui',
    title: 'Candle chart',
    description:
      'Price candles and volume with a crosshair, pan, zoom, moving averages, price lines you can drag and a keyboard reading.',
    files: [
      { path: 'registry/ndeko/ui/candle-chart.tsx', type: 'registry:ui' },
    ],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'carousel',
    type: 'registry:ui',
    title: 'Carousel',
    description:
      'Slides that snap, moved by drag, arrows, dots or the keyboard.',
    files: [{ path: 'registry/ndeko/ui/carousel.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'color-picker',
    type: 'registry:ui',
    title: 'Color picker',
    description:
      'An area, hue and opacity sliders, hex, RGB and HSL fields and swatches, with its own color conversions.',
    files: [
      { path: 'registry/ndeko/ui/color-picker.tsx', type: 'registry:ui' },
    ],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'context-menu',
    type: 'registry:ui',
    title: 'Context menu',
    description:
      'A menu opened by a right press, a long press or Shift and F10, with submenus, checkbox items and radio items.',
    files: [
      { path: 'registry/ndeko/ui/context-menu.tsx', type: 'registry:ui' },
    ],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'drawer',
    type: 'registry:ui',
    title: 'Drawer',
    description:
      'A bottom sheet dragged between snap points and dismissed by a drag, the backdrop or Escape.',
    files: [{ path: 'registry/ndeko/ui/drawer.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'empty-state',
    type: 'registry:ui',
    title: 'Empty state',
    description:
      'An icon, a title, a sentence and the actions that lead out of an empty screen.',
    files: [{ path: 'registry/ndeko/ui/empty-state.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'media-scrubber',
    type: 'registry:ui',
    title: 'Media scrubber',
    description:
      'A seek bar with the loaded part, chapters, the time under the pointer, drag and arrow keys.',
    files: [
      { path: 'registry/ndeko/ui/media-scrubber.tsx', type: 'registry:ui' },
    ],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'menubar',
    type: 'registry:ui',
    title: 'Menubar',
    description:
      'A row of menus that open on press, follow the pointer and move with the left and right arrow keys.',
    files: [{ path: 'registry/ndeko/ui/menubar.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'number-field',
    type: 'registry:ui',
    title: 'Number field',
    description:
      'A number field with steppers that repeat while held, a label to drag and formatted values.',
    files: [
      { path: 'registry/ndeko/ui/number-field.tsx', type: 'registry:ui' },
    ],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'order-book',
    type: 'registry:ui',
    title: 'Order book',
    description:
      'Bids and asks around their spread, with bars for depth, marks on your own prices and rows you can press.',
    files: [{ path: 'registry/ndeko/ui/order-book.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'page-moves',
    type: 'registry:ui',
    title: 'Page moves',
    description:
      'Three helpers that focus an element by id, bring it into view in its box, or scroll a box to it.',
    files: [{ path: 'registry/ndeko/ui/page-moves.ts', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'phone-input',
    type: 'registry:ui',
    title: 'Phone input',
    description:
      'A phone field with a searchable country picker that groups the digits while they are typed.',
    files: [{ path: 'registry/ndeko/ui/phone-input.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'qr-code',
    type: 'registry:ui',
    title: 'QR code',
    description:
      'A QR code drawn as one SVG path from any text up to 213 bytes, always dark on light so a camera reads it.',
    files: [{ path: 'registry/ndeko/ui/qr-code.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'rating',
    type: 'registry:ui',
    title: 'Rating',
    description:
      'A star rating with half steps, arrow keys and a read only form.',
    files: [{ path: 'registry/ndeko/ui/rating.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'resizable',
    type: 'registry:ui',
    title: 'Resizable',
    description:
      'Panels split by handles that move with the pointer or the arrow keys, with limits, collapse and nesting.',
    files: [{ path: 'registry/ndeko/ui/resizable.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'sidebar',
    type: 'registry:ui',
    title: 'Sidebar',
    description:
      'A side navigation that folds to icons or slides away, and becomes a sheet on a small screen.',
    files: [{ path: 'registry/ndeko/ui/sidebar.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'signature-pad',
    type: 'registry:ui',
    title: 'Signature pad',
    description:
      'A field to sign with a pointer, drawn as smooth SVG paths, with undo, clear and an empty state.',
    files: [
      { path: 'registry/ndeko/ui/signature-pad.tsx', type: 'registry:ui' },
    ],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'sortable',
    type: 'registry:ui',
    title: 'Sortable',
    description:
      'A list or a grid reordered by drag or by keyboard, with each move announced.',
    files: [{ path: 'registry/ndeko/ui/sortable.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'sparkline',
    type: 'registry:ui',
    title: 'Sparkline',
    description:
      'A small line or area drawn from numbers, with a tone for up and down and the change written next to it.',
    files: [{ path: 'registry/ndeko/ui/sparkline.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'tags-input',
    type: 'registry:ui',
    title: 'Tags input',
    description:
      'A field that turns typed text into tags, with suggestions, a limit and its own checks.',
    files: [{ path: 'registry/ndeko/ui/tags-input.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'time-picker',
    type: 'registry:ui',
    title: 'Time picker',
    description:
      'A time field that reads typed times and opens hour and minute columns, on 12 or 24 hours.',
    files: [{ path: 'registry/ndeko/ui/time-picker.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'token-mark',
    type: 'registry:ui',
    title: 'Token mark',
    description:
      'A round mark drawn from a seed, the same for the same token, with an optional network badge.',
    files: [{ path: 'registry/ndeko/ui/token-mark.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'video-player',
    type: 'registry:ui',
    title: 'Video player',
    description:
      'A video stage with captions, controls that step aside, full screen and picture in picture.',
    files: [
      { path: 'registry/ndeko/ui/video-player.tsx', type: 'registry:ui' },
    ],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
  {
    name: 'waveform',
    type: 'registry:ui',
    title: 'Waveform',
    description:
      'Bars drawn from samples, filled as the sound plays, to press or drag to seek.',
    files: [{ path: 'registry/ndeko/ui/waveform.tsx', type: 'registry:ui' }],
    registryDependencies: ['theme'],
    categories: ['primitives'],
  },
];

import type { BlockManifest } from '@/registry/ndeko/blocks/types';

export const manifest: BlockManifest = [
  {
    name: 'trading-block-01',
    title: 'Trading desk',
    description:
      'A desk with a watchlist, a chart, an order area and positions, each one resizable, where orders fill as prices move.',
    files: [
      'index.tsx',
      'desk.ts',
      'lists.tsx',
      'live.ts',
      'market.ts',
      'panel.tsx',
      'split.tsx',
      'ticket.tsx',
    ],
    previewHeight: 980,
  },
  {
    name: 'trading-block-02',
    title: 'Portfolio overview',
    description:
      'A portfolio with its performance, what moved it today, holdings by sector and a margin meter.',
    files: [
      'index.tsx',
      'holdings.tsx',
      'impact.tsx',
      'live.ts',
      'margin.tsx',
      'market.ts',
      'panel.tsx',
      'performance.tsx',
      'plot.tsx',
    ],
    previewHeight: 1120,
  },
  {
    name: 'trading-block-03',
    title: 'Symbol page',
    description:
      'A page for one company with its chart, key figures, your position and a ticket to trade it.',
    files: [
      'index.tsx',
      'facts.tsx',
      'live.ts',
      'market.ts',
      'panel.tsx',
      'ticket.tsx',
    ],
    previewHeight: 1240,
  },
  {
    name: 'trading-block-04',
    title: 'Mobile order flow',
    description:
      'An order placed on a phone in four screens, from the list to a button you hold.',
    files: [
      'index.tsx',
      'hold-button.tsx',
      'keypad.tsx',
      'live.ts',
      'market.ts',
      'panel.tsx',
      'ticket.ts',
    ],
    previewHeight: 760,
  },
];

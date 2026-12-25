import type { BlockManifest } from '@/registry/ndeko/blocks/types';

export const manifest: BlockManifest = [
  {
    name: 'crypto-block-01',
    title: 'Wallet home',
    description:
      'A wallet page with its balance, its tokens, its recent activity and a dialog to receive.',
    files: [
      'index.tsx',
      'activity.tsx',
      'balance.tsx',
      'chart.tsx',
      'data.ts',
      'lists.tsx',
      'panel.tsx',
      'wallet.ts',
    ],
    previewHeight: 1080,
  },
  {
    name: 'crypto-block-02',
    title: 'Swap page',
    description:
      'A swap form beside the pools it uses and the answers to the questions people ask first.',
    files: [
      'index.tsx',
      'data.ts',
      'panel.tsx',
      'swap-card.tsx',
      'swap-quote.ts',
      'token-field.tsx',
      'wallet.ts',
    ],
    previewHeight: 860,
  },
  {
    name: 'crypto-block-03',
    title: 'Transaction detail',
    description:
      'One transaction with its confirmations, both parties, its fee and its raw data.',
    files: ['index.tsx', 'data.ts', 'panel.tsx', 'wallet.ts'],
    previewHeight: 1180,
  },
];

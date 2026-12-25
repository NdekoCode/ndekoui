import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'number-field-01',
    source: 'ndeko',
    title: 'Quote lines',
    description: 'Quantities and prices with a total that updates as you type.',
  },
  {
    name: 'number-field-02',
    source: 'ndeko',
    title: 'Recipe scaler',
    description: 'Change the number of guests and every amount follows.',
  },
  {
    name: 'number-field-03',
    source: 'ndeko',
    title: 'Loan calculator',
    description: 'Amount, rate and years, with the cost drawn below.',
  },
  {
    name: 'number-field-04',
    source: 'ndeko',
    title: 'Stock transfer',
    description: 'Move items between two stores without going below zero.',
  },
];

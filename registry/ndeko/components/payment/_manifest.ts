import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'payment-01',
    source: 'ndeko',
    title: 'Card with preview',
    description:
      'A card form that fills a drawn card while you type and turns it over for the code.',
  },
  {
    name: 'payment-02',
    source: 'ndeko',
    title: 'Card checks',
    description:
      'The brand, the number and the expiry date of a card, each checked while you type.',
  },
  {
    name: 'payment-03',
    source: 'ndeko',
    title: 'Saved methods',
    description:
      'Saved payment methods with a default one, expiry warnings and a confirmation to remove one.',
  },
  {
    name: 'payment-04',
    source: 'ndeko',
    title: 'Split payment',
    description:
      'A bill shared in equal parts or in own amounts, exact to the cent.',
  },
  {
    name: 'payment-05',
    source: 'ndeko',
    title: 'Payment sheet',
    description:
      'A sheet that slides over a product page, with three ways to pay and a refused payment.',
  },
  {
    name: 'payment-06',
    source: 'ndeko',
    title: 'Invoice payment',
    description:
      'An invoice with its lines and tax, paid in full or in two halves.',
  },
  {
    name: 'payment-07',
    source: 'ndeko',
    title: 'Order refund',
    description:
      'A refund built from the items of an order, with a reason and a final confirmation.',
  },
  {
    name: 'payment-08',
    source: 'ndeko',
    title: 'Payout schedule',
    description:
      'How often sales are paid out, with the next four dates and amounts worked out.',
  },
  {
    name: 'payment-09',
    source: 'ndeko',
    title: 'Plan change',
    description:
      'A plan change with the credit and the charge worked out from the days left.',
  },
  {
    name: 'payment-10',
    source: 'ndeko',
    title: 'Payment link',
    description:
      'A link and its QR code made from an amount and a note, for one payment or for many.',
  },
];

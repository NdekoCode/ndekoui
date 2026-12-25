import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'crypto-01',
    source: 'ndeko',
    title: 'Connect a wallet',
    description:
      'A dialog that lists wallets, waits for the approval, and handles a refusal or a disconnect.',
  },
  {
    name: 'crypto-02',
    source: 'ndeko',
    title: 'Balance card',
    description:
      'The total balance with its trend over three periods and a button that hides the amounts.',
  },
  {
    name: 'crypto-03',
    source: 'ndeko',
    title: 'Token list',
    description:
      'Tokens sorted by value, with a search, a refresh and the small balances hidden on demand.',
  },
  {
    name: 'crypto-04',
    source: 'ndeko',
    title: 'Send in steps',
    description:
      'A transfer in three steps that checks the address and spots one that imitates a known contact.',
  },
  {
    name: 'crypto-05',
    source: 'ndeko',
    title: 'Receive tokens',
    description:
      'A QR code and an address for each network, with an optional amount to request.',
  },
  {
    name: 'crypto-06',
    source: 'ndeko',
    title: 'Token swap',
    description:
      'A swap with its rate, route, price impact and slippage limit, and a confirmation for costly orders.',
  },
  {
    name: 'crypto-07',
    source: 'ndeko',
    title: 'Transaction review',
    description:
      'The last check before a transfer, with three fee speeds and a warning when the balance is short.',
  },
  {
    name: 'crypto-08',
    source: 'ndeko',
    title: 'Transaction tracker',
    description:
      'A transaction followed from the signature to the last confirmation, including a failed one.',
  },
  {
    name: 'crypto-09',
    source: 'ndeko',
    title: 'Activity by day',
    description:
      'Transactions grouped by day, filtered by kind, each one opening on its details.',
  },
  {
    name: 'crypto-10',
    source: 'ndeko',
    title: 'Network switcher',
    description:
      'A menu that changes the network and offers a new try when one does not answer.',
  },
  {
    name: 'crypto-11',
    source: 'ndeko',
    title: 'Network bridge',
    description:
      'The same token moved to another network, with its fees, its expected time and its three stages.',
  },
  {
    name: 'crypto-12',
    source: 'ndeko',
    title: 'Staking form',
    description:
      'An amount and a lock period with the reward shown as an estimate and the risk stated.',
  },
  {
    name: 'crypto-13',
    source: 'ndeko',
    title: 'Collectibles gallery',
    description:
      'A grid of pieces with favourites and a dialog that shows the details of each one.',
  },
  {
    name: 'crypto-14',
    source: 'ndeko',
    title: 'Recovery phrase',
    description:
      'Twelve words revealed on demand, then checked by picking three of them.',
  },
  {
    name: 'crypto-15',
    source: 'ndeko',
    title: 'App permissions',
    description:
      'The apps allowed to spend tokens, what each one can reach, and a button to revoke it.',
  },
  {
    name: 'crypto-16',
    source: 'ndeko',
    title: 'Network fees',
    description:
      'The fee through the day, the cheapest hour, the cost of each action and an alert under a limit.',
  },
  {
    name: 'crypto-17',
    source: 'ndeko',
    title: 'Shared approval',
    description:
      'A payment that goes out once three of five people approve it, with votes that can change.',
  },
  {
    name: 'crypto-18',
    source: 'ndeko',
    title: 'Address book',
    description:
      'Saved contacts with a search, a checked form to add one and a confirmation to remove one.',
  },
  {
    name: 'crypto-19',
    source: 'ndeko',
    title: 'Portfolio by network',
    description:
      'One bar split by network, where each part opens the tokens it holds.',
  },
  {
    name: 'crypto-20',
    source: 'ndeko',
    title: 'Risky signature',
    description:
      'A signature request explained in plain words, where the safe choice comes first.',
  },
];

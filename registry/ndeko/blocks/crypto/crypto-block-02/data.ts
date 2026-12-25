type Pool = {
  first: string;
  second: string;
  depthUsd: number;
  tradedUsd: number;
};

export const POOLS: readonly Pool[] = [
  { first: 'TRN', second: 'OXD', depthUsd: 250_000, tradedUsd: 61_400 },
  { first: 'VELD', second: 'OXD', depthUsd: 250_000, tradedUsd: 38_900 },
  { first: 'FRNL', second: 'OXD', depthUsd: 9_000, tradedUsd: 1_150 },
  { first: 'QORI', second: 'OXD', depthUsd: 9_000, tradedUsd: 420 },
];

export const QUESTIONS = [
  {
    title: 'Why is the amount an estimate?',
    answer:
      'The price can move between the moment you confirm and the moment the network records the swap. Your slippage limit says how much of that you accept.',
  },
  {
    title: 'What is the price impact?',
    answer:
      'A large order moves the price of a small pool against you. Split it, or pick a deeper pool, to lose less.',
  },
  {
    title: 'Can a swap be cancelled?',
    answer:
      'Only before you confirm it in your wallet. Once the network has it, nobody can undo it.',
  },
];

export function depthWordsOf(pool: Pool) {
  if (pool.depthUsd < 50_000) {
    return 'Shallow';
  }
  return 'Deep';
}

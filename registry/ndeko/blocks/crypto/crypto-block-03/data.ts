import { countOf } from '@/registry/ndeko/lib/words';
import type { BadgeProps } from '@/registry/ndeko/ui/badge';

export const TRANSACTION_ID = 'tx8bzwfatm6grq0a397s3bw3w455r4tg60755nfn';

export const RECEIVER = 'trn1qykym3pysd2jh6nmektvmtezmspf20xj33a4z6';

export const RECEIVER_NAME = 'Ines Varga';

export const NEEDED = 12;

export const STARTING_CONFIRMATIONS = 7;

export const AMOUNT = 12.5;

export const FEE_USED = 0.0214;

export const FEE_LIMIT = 0.0258;

export const FEE_PERCENT = (FEE_USED / FEE_LIMIT) * 100;

export const FACTS = [
  { label: 'Block', value: '8,204,117' },
  { label: 'Position in the block', value: '42' },
  { label: 'Order in your account', value: '118' },
  { label: 'Note', value: 'Studio deposit' },
];

export const RAW =
  'transfer\n  from: trn18mse…qmjusj\n  to: trn1qyky…33a4z6\n  token: TRN\n  amount: 12500000';

type State = {
  label: string;
  variant: BadgeProps['variant'];
  words: string;
};

export function stateOf(confirmations: number): State {
  if (confirmations >= NEEDED) {
    return {
      label: 'Final',
      variant: 'success',
      words: 'Nobody can change or undo this transfer now.',
    };
  }
  const more = countOf(NEEDED - confirmations, 'confirmation');
  return {
    label: 'Confirming',
    variant: 'info',
    words: `${more} to go before it is final.`,
  };
}

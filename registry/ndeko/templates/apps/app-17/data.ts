import type { Dispute, Payment, PaymentEvent, Payout } from './model';

function eventOf(title: string, note: string, time: string): PaymentEvent {
  return { title, note, time };
}

function paymentOf(
  id: number,
  who: string,
  what: string,
  cents: number,
  changes: Partial<Payment> = {}
): Payment {
  const share = (cents * 29) / 1000;
  return {
    id,
    who,
    what,
    cents,
    refunded: 0,
    fee: Math.floor(share) + 30,
    state: 'paid',
    method: 'Card ending 4417',
    time: 'Today, 09:12',
    dispute: null,
    events: [
      eventOf('Checkout started', 'From the order page', '09:10'),
      eventOf('Payment accepted', 'Confirmed by the bank', '09:12'),
    ],
    ...changes,
  };
}

function disputeOf(reason: string, due: string): Dispute {
  return { reason, due, stage: 'open', sent: 0 };
}

function openedOf(reason: string) {
  return eventOf('Dispute opened', reason, 'Yesterday');
}

export const PROOFS = [
  'Receipt sent to the customer',
  'Proof of delivery',
  'Messages with the customer',
  'Refund policy they accepted',
];

export const REASONS = ['Customer asked', 'Paid twice', 'Item missing'];

export const TAKINGS = [
  412, 380, 505, 468, 610, 724, 690, 455, 520, 588, 640, 702, 815, 768,
];

export const FIRST_PAYMENTS: readonly Payment[] = [
  paymentOf(4021, 'Ilse Vandermeer', 'Oak stool, 2 pieces', 18_400),
  paymentOf(4020, 'Studio Kestrel', 'Meeting table', 124_000, {
    method: 'Bank debit',
    time: 'Today, 08:47',
    state: 'pending',
    events: [eventOf('Debit requested', 'Banks take up to 3 days', '08:47')],
  }),
  paymentOf(4019, 'Dario Feld', 'Linen lamp', 8_900, {
    time: 'Today, 08:15',
  }),
  paymentOf(4018, 'Greta Osei', 'Wall shelf, walnut', 21_600, {
    method: 'Card ending 0932',
    time: 'Yesterday, 17:30',
    dispute: disputeOf('Says the parcel never arrived', 'Answer before Friday'),
    events: [
      eventOf('Payment accepted', 'Confirmed by the bank', '2 Nov'),
      eventOf('Parcel handed over', 'Signed at the door', '5 Nov'),
      openedOf('Says the parcel never arrived'),
    ],
  }),
  paymentOf(4017, 'Marlon Reyes', 'Reading chair', 64_500, {
    method: 'Card ending 7710',
    time: 'Yesterday, 15:02',
    state: 'failed',
    events: [
      eventOf('Checkout started', 'From the order page', '15:01'),
      eventOf('Card declined', 'Not enough funds', '15:02'),
    ],
  }),
  paymentOf(4016, 'Petra Lindholm', 'Desk set, 5 pieces', 15_200, {
    time: 'Yesterday, 11:26',
    refunded: 4_000,
    events: [
      eventOf('Payment accepted', 'Confirmed by the bank', '11:26'),
      eventOf('$40.00 refunded', 'Item missing', '14:08'),
    ],
  }),
  paymentOf(4015, 'Hugo Amsel', 'Coat stand', 11_800, {
    method: 'Card ending 2284',
    time: 'Monday, 18:44',
    dispute: disputeOf(
      'Does not recognise the payment',
      'Answer before Tuesday'
    ),
    events: [
      eventOf('Payment accepted', 'Confirmed by the bank', '28 Oct'),
      openedOf('Does not recognise the payment'),
    ],
  }),
  paymentOf(4014, 'Atelier Moss', 'Bench, custom length', 87_000, {
    time: 'Monday, 13:09',
  }),
  paymentOf(4013, 'Yara Benedetti', 'Side table', 23_900, {
    method: 'Bank debit',
    time: 'Monday, 10:31',
  }),
];

export const FIRST_PAYOUTS: readonly Payout[] = [
  { id: 212, day: 'Monday', cents: 184_250, hasArrived: true },
  { id: 211, day: 'Last Thursday', cents: 96_480, hasArrived: true },
  { id: 210, day: 'Last Monday', cents: 210_730, hasArrived: true },
  { id: 209, day: '2 weeks ago', cents: 142_015, hasArrived: true },
];

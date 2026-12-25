export const WALLET_NAME = 'Burrow';

export const NETWORK_NAME = 'Veyra network';

export type Token = {
  symbol: string;
  name: string;
  series: string;
  // NOTE: in cents.
  cents: number;
  // NOTE: in hundredths of a percent.
  dayChange: number;
  // NOTE: in ten-thousandths of a token, like every amount here.
  starting: number;
  address: string;
};

export const TOKENS: Token[] = [
  {
    symbol: 'VYR',
    name: 'Veyra',
    series: 'var(--series-1)',
    cents: 18_240,
    dayChange: 214,
    starting: 142_500,
    address: 'vy1q7m4kd02xhn8wtz6pcr5ejul3sfa9g',
  },
  {
    symbol: 'MRLD',
    name: 'Marl Dollar',
    series: 'var(--series-2)',
    cents: 100,
    dayChange: 0,
    starting: 21_864_000,
    address: 'vy1m9t3xk7ehw2dqz5nrc8pjul4sfa0g',
  },
  {
    symbol: 'TSSL',
    name: 'Tessil',
    series: 'var(--series-3)',
    cents: 742,
    dayChange: -163,
    starting: 1_860_000,
    address: 'vy1t6c2wz9rkd4hxm8nqp5ejul7sfa3g',
  },
  {
    symbol: 'QNDR',
    name: 'Quondar',
    series: 'var(--series-4)',
    cents: 3_165,
    dayChange: 48,
    starting: 236_000,
    address: 'vy1d8n5pk3xwt7zhq2mrc6ejul9sfa4g',
  },
];

type Person = {
  name: string;
  address: string;
};

export const PEOPLE: Person[] = [
  { name: 'Odile Marchetti', address: 'vy1h4rk8wz2tnx6dqm9pc5ejul3sfa7g' },
  { name: 'Bram Okonjo', address: 'vy1c7xk3np9wtd5zhq2mr8ejul4sfa6g' },
  { name: 'Savings vault', address: 'vy1z2mw6tk8xhd4nqp7rc9ejul5sfa3g' },
];

export type MoveKind = 'sent' | 'received' | 'swapped';

export type MoveState = 'pending' | 'done' | 'failed';

export type TokenAmount = {
  token: number;
  units: number;
};

export type Move = {
  id: number;
  kind: MoveKind;
  token: number;
  units: number;
  received?: TokenAmount;
  with: string;
  when: string;
  state: MoveState;
};

export const STARTING_MOVES: Move[] = [
  {
    id: 6,
    kind: 'received',
    token: 1,
    units: 6_500_000,
    with: 'Odile Marchetti',
    when: 'Today, 09:12',
    state: 'done',
  },
  {
    id: 5,
    kind: 'sent',
    token: 0,
    units: 3_200,
    with: 'Savings vault',
    when: 'Yesterday',
    state: 'done',
  },
  {
    id: 4,
    kind: 'swapped',
    token: 1,
    units: 4_000_000,
    received: { token: 2, units: 537_400 },
    with: 'Swap',
    when: 'Dec 21',
    state: 'done',
  },
  {
    id: 3,
    kind: 'received',
    token: 3,
    units: 80_000,
    with: 'Bram Okonjo',
    when: 'Dec 17',
    state: 'done',
  },
  {
    id: 2,
    kind: 'sent',
    token: 2,
    units: 250_000,
    with: 'Bram Okonjo',
    when: 'Dec 14',
    state: 'failed',
  },
  {
    id: 1,
    kind: 'received',
    token: 0,
    units: 50_000,
    with: 'Odile Marchetti',
    when: 'Dec 9',
    state: 'done',
  },
];

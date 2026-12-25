import { ADDRESS_LENGTH, type Network } from './wallet';

export type Contact = {
  name: string;
  address: string;
  network: string;
};

export const CONTACTS: readonly Contact[] = [
  {
    name: 'Ines Varga',
    address: 'trn1qykym3pysd2jh6nmektvmtezmspf20xj33a4z6',
    network: 'tarnway',
  },
  {
    name: 'Studio rent',
    address: 'trn1562xpgm5ae2gg3k9f040tm3umbcuekzw7ghhev',
    network: 'tarnway',
  },
  {
    name: 'Tomas Lindqvist',
    address: 'vld1u7e96v5yxkf28yku0sp8yraxetjqpcx7zujrxw',
    network: 'veldra',
  },
  {
    name: 'Savings vault',
    address: 'lmh133qbrnw9294rndh5vwstqc86cye0w5etru7cp0',
    network: 'lumeth',
  },
];

export const LOOKALIKE_ADDRESS = 'trn1qykymq4n7ndwxr3xwvcf2uz83h8jec3v33a4z6';

const EDGE = 6;

const PLAIN = /^[a-z0-9]*$/;

export type AddressReport =
  | { kind: 'empty' }
  | { kind: 'invalid'; problem: string }
  | { kind: 'lookalike'; name: string }
  | { kind: 'known'; name: string }
  | { kind: 'new' };

export function canContinueWith(report: AddressReport) {
  return report.kind === 'known' || report.kind === 'new';
}

export function addressProblemOf(address: string, network: Network) {
  if (!address.startsWith(network.prefix)) {
    return `${network.name} addresses start with ${network.prefix}`;
  }
  const count = Array.from(address).length;
  if (count !== ADDRESS_LENGTH) {
    return `An address has ${ADDRESS_LENGTH} characters, this one has ${count}`;
  }
  if (!PLAIN.test(address)) {
    return 'Use only small letters and digits';
  }
  return null;
}

function looksLike(address: string, known: string) {
  const hasSameStart = address.slice(0, EDGE) === known.slice(0, EDGE);
  const hasSameEnd = address.slice(-EDGE) === known.slice(-EDGE);
  return hasSameStart && hasSameEnd;
}

export function addressReportOf(
  typed: string,
  network: Network
): AddressReport {
  const address = typed.trim();
  if (address === '') {
    return { kind: 'empty' };
  }
  const problem = addressProblemOf(address, network);
  if (problem) {
    return { kind: 'invalid', problem };
  }
  const known = CONTACTS.find((contact) => contact.address === address);
  if (known) {
    return { kind: 'known', name: known.name };
  }
  const lookalike = CONTACTS.find((contact) =>
    looksLike(address, contact.address)
  );
  if (lookalike) {
    return { kind: 'lookalike', name: lookalike.name };
  }
  return { kind: 'new' };
}

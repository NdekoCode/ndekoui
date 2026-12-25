export const PRODUCT_NAME = 'Rookhaven';

export const ADDRESS_HOST = 'rookhaven.example';

export const SAVE_MS = 1000;

export const SIZES = [
  'Just me',
  '2 to 10',
  '11 to 50',
  '51 to 200',
  'Over 200',
];

export const INDUSTRIES = [
  'Building and repairs',
  'Education',
  'Farming and food',
  'Health',
  'Software',
  'Something else',
];

const TAKEN_ADDRESSES = ['tidewater', 'marlow', 'rookhaven'];

export function isTaken(address: string) {
  return TAKEN_ADDRESSES.includes(address);
}

export function suggestionOf(address: string) {
  return `${address}-hq`;
}

export function initialOf(name: string) {
  const [first = 'O'] = name.trim();
  return first.toUpperCase();
}

export function takenProblemOf(address: string) {
  if (isTaken(address)) {
    return 'Someone already uses this address';
  }
  return null;
}

export function addressProblemOf(address: string) {
  if (address === '') {
    return 'Choose an address';
  }
  return takenProblemOf(address);
}

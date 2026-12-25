export const PRODUCT_NAME = 'Paperkite';

const INVITE_HOST = 'paperkite.example/join';

export const JOIN_MS = 1000;

const FIRST_PLACE = 214;

export const PLACES_PER_INVITE = 40;

export const INVITE_LIMIT = 5;

export function placeOf(inviteCount: number) {
  const place = FIRST_PLACE - inviteCount * PLACES_PER_INVITE;
  return Math.max(place, 1);
}

export function progressOf(place: number) {
  const moved = FIRST_PLACE - place;
  const share = Math.floor((moved * 100) / FIRST_PLACE);
  return Math.max(share, 4);
}

export function invitesLineOf(count: number) {
  const left = INVITE_LIMIT - count;
  if (left === 0) {
    return 'All your invitations are used';
  }
  if (left === 1) {
    return '1 invitation left';
  }
  return `${left} invitations left`;
}

export function inviteLinkOf(email: string) {
  const [local] = email.trim().toLowerCase().split('@');
  const kept = local.replace(/[^a-z0-9]/g, '');
  return `${INVITE_HOST}/${kept}`;
}

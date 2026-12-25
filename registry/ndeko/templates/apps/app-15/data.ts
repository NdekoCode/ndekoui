import type { Move, Person, Room, RoomId, Status, Talk } from './model';

function room(
  id: RoomId,
  name: string,
  hint: string,
  place: Room['place'],
  seats: number
): Room {
  return { id, name, hint, place, seats };
}

export const ROOMS: readonly Room[] = [
  room(
    'studio',
    'Studio',
    'Open desks, talk freely',
    [1.0, 1.5, 40.0, 45.0],
    8
  ),
  room('library', 'Library', 'Quiet, no calls', [42.5, 1.5, 26.0, 45.0], 6),
  room(
    'focus',
    'Focus booth',
    'Knock before you enter',
    [70.0, 1.5, 29.0, 27.0],
    2
  ),
  room(
    'kitchen',
    'Kitchen',
    'Coffee and small talk',
    [70.0, 31.0, 29.0, 30.0],
    6
  ),
  room(
    'atlas',
    'Atlas room',
    'Weekly review until 11:30',
    [1.0, 49.5, 33.0, 49.0],
    8
  ),
  room(
    'harbor',
    'Harbor room',
    'Free until 14:00',
    [35.5, 49.5, 33.0, 49.0],
    4
  ),
  room('garden', 'Garden', 'Out for a walk', [70.0, 63.5, 29.0, 35.0], 8),
];

function person(
  id: number,
  name: string,
  role: string,
  room: RoomId,
  status: Status,
  doing: string
): Person {
  return { id, name, role, room, status, doing };
}

export const PEOPLE: readonly Person[] = [
  person(1, 'Noor Halabi', 'Design', 'studio', 'free', 'Icons for the new map'),
  person(2, 'Teo Marchetti', 'Design', 'studio', 'busy', 'Type scale, round 3'),
  person(3, 'Ines Okafor', 'Support', 'studio', 'free', 'Morning questions'),
  person(4, 'Kofi Brandt', 'Engineering', 'library', 'focus', 'Offline mode'),
  person(
    5,
    'Lena Sorokin',
    'Engineering',
    'library',
    'focus',
    'Reading a long review'
  ),
  person(6, 'Ravi Castellan', 'Finance', 'focus', 'busy', 'Closing the month'),
  person(7, 'Pia Nakagawa', 'Marketing', 'kitchen', 'free', 'Second coffee'),
  person(8, 'Joss Lindqvist', 'Engineering', 'atlas', 'busy', 'Weekly review'),
  person(9, 'Mara Delacroix', 'Product', 'atlas', 'busy', 'Weekly review'),
  person(10, 'Oskar Bellamy', 'Product', 'atlas', 'busy', 'Weekly review'),
  person(11, 'Wren Castile', 'Marketing', 'garden', 'away', 'Back at 11'),
];

export const MOVES: readonly Move[] = [
  { tick: 6, person: 1, room: 'kitchen' },
  { tick: 12, person: 7, room: 'studio' },
  { tick: 18, person: 11, room: 'harbor' },
  { tick: 24, person: 3, room: 'harbor' },
  { tick: 32, person: 1, room: 'studio' },
  { tick: 40, person: 7, room: 'kitchen' },
  { tick: 48, person: 3, room: 'studio' },
  { tick: 56, person: 11, room: 'garden' },
];

export const FIRST_TALKS: readonly Talk[] = [
  {
    id: 1,
    room: 'studio',
    who: 'Noor Halabi',
    text: 'The pins read well at small sizes now',
  },
  {
    id: 2,
    room: 'studio',
    who: 'Teo Marchetti',
    text: 'Can you try them on the dark map',
  },
  {
    id: 3,
    room: 'atlas',
    who: 'Mara Delacroix',
    text: 'Two points left, then we are done',
  },
  {
    id: 4,
    room: 'kitchen',
    who: 'Pia Nakagawa',
    text: 'There is cake next to the sink',
  },
];

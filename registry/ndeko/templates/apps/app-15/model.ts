import type { Dispatch, SetStateAction } from 'react';

import { FIRST_TALKS, MOVES, PEOPLE, ROOMS } from './data';

const LOOP_TICKS = 60;

const KNOCK_TICKS = 3;

const REPLY_TICKS = 2;

export const ME = 'Sana Whitlock';

export type RoomId =
  'studio' | 'library' | 'focus' | 'kitchen' | 'atlas' | 'harbor' | 'garden';

export type Room = {
  id: RoomId;
  name: string;
  hint: string;
  // NOTE: Left, top, width and height on the floor plan, in percent.
  place: readonly [number, number, number, number];
  seats: number;
};

export type Status = 'free' | 'busy' | 'focus' | 'away';

export const STATUSES: readonly Status[] = ['free', 'busy', 'focus', 'away'];

export const STATUS_LABELS: Record<Status, string> = {
  free: 'Free to talk',
  busy: 'Busy',
  focus: 'Do not disturb',
  away: 'Away',
};

export const STATUS_DOTS: Record<Status, string> = {
  free: 'bg-success',
  busy: 'bg-warning',
  focus: 'bg-destructive',
  away: 'bg-muted-foreground',
};

export type Person = {
  id: number;
  name: string;
  role: string;
  room: RoomId;
  status: Status;
  doing: string;
};

export type Move = {
  tick: number;
  person: number;
  room: RoomId;
};

export type Talk = {
  id: number;
  room: RoomId;
  who: string;
  text: string;
};

type Reply = {
  left: number;
  room: RoomId;
};

export type Office = {
  people: readonly Person[];
  talks: readonly Talk[];
  tick: number;
  myRoom: RoomId;
  selected: RoomId | null;
  hasPicked: boolean;
  status: Status;
  hasMic: boolean;
  hasCamera: boolean;
  // NOTE: Seconds spent in the call, or null outside a call.
  call: number | null;
  // NOTE: Seconds left before someone answers the knock.
  knock: number | null;
  query: string;
  draft: string;
  reply: Reply | null;
  spoken: string;
};

export type OfficeProps = {
  office: Office;
  setOffice: Dispatch<SetStateAction<Office>>;
};

export const FIRST_OFFICE: Office = {
  people: PEOPLE,
  talks: FIRST_TALKS,
  tick: 0,
  myRoom: 'studio',
  selected: 'studio',
  hasPicked: false,
  status: 'free',
  hasMic: false,
  hasCamera: false,
  call: null,
  knock: null,
  query: '',
  draft: '',
  reply: null,
  spoken: '',
};

export function roomOf(id: RoomId) {
  return ROOMS.find((room) => room.id === id) ?? ROOMS[0];
}

export function isQuiet(id: RoomId) {
  return id === 'library';
}

export function peopleIn(office: Office, room: RoomId) {
  return office.people.filter((person) => person.room === room);
}

export function foundPeopleOf(office: Office) {
  const wanted = office.query.trim().toLowerCase();
  return office.people.filter((person) => {
    const hasName = person.name.toLowerCase().includes(wanted);
    const hasRole = person.role.toLowerCase().includes(wanted);
    return hasName || hasRole;
  });
}

export function headCountOf(office: Office, room: RoomId) {
  const others = peopleIn(office, room).length;
  if (office.myRoom === room) {
    return others + 1;
  }
  return others;
}

export function presentTextOf(office: Office) {
  const present = office.people.filter((person) => person.status !== 'away');
  return `${present.length + 1} here now`;
}

export function isFull(office: Office, room: Room) {
  const isMine = office.myRoom === room.id;
  return !isMine && headCountOf(office, room.id) >= room.seats;
}

export function withSelected(office: Office, room: RoomId): Office {
  return { ...office, selected: room, hasPicked: true, draft: '' };
}

export function withRoomClosed(office: Office): Office {
  return { ...office, selected: null };
}

function arrivedIn(office: Office, id: RoomId): Office {
  return {
    ...withCallLeft(office),
    knock: null,
    myRoom: id,
    selected: id,
    spoken: `You are in ${roomOf(id).name}`,
  };
}

export function withEntry(office: Office, id: RoomId): Office {
  const room = roomOf(id);
  if (isFull(office, room)) {
    return { ...office, spoken: `${room.name} is full` };
  }
  if (id === 'focus') {
    return {
      ...office,
      knock: KNOCK_TICKS,
      spoken: `You knock at the ${room.name}`,
    };
  }
  return arrivedIn(office, id);
}

export function withKnockStopped(office: Office): Office {
  return { ...office, knock: null, spoken: 'You did not enter' };
}

export function withCallJoined(office: Office): Office {
  if (isQuiet(office.myRoom)) {
    return office;
  }
  return {
    ...office,
    call: 0,
    hasMic: true,
    spoken: `You joined the call in ${roomOf(office.myRoom).name}`,
  };
}

export function withCallLeft(office: Office): Office {
  if (office.call === null) {
    return office;
  }
  return {
    ...office,
    call: null,
    hasMic: false,
    hasCamera: false,
    spoken: 'You left the call',
  };
}

export function withMicToggled(office: Office): Office {
  if (office.call === null) {
    return office;
  }
  return { ...office, hasMic: !office.hasMic };
}

export function withCameraToggled(office: Office): Office {
  if (office.call === null) {
    return office;
  }
  return { ...office, hasCamera: !office.hasCamera };
}

export function withStatus(office: Office, status: Status): Office {
  const label = STATUS_LABELS[status].toLowerCase();
  return { ...office, status, spoken: `Your status is ${label}` };
}

export function talksIn(office: Office, room: RoomId) {
  return office.talks.filter((talk) => talk.room === room);
}

function withTalk(
  office: Office,
  room: RoomId,
  who: string,
  text: string
): Office {
  const talk = { id: office.talks.length + 1, room, who, text };
  return { ...office, talks: [...office.talks, talk] };
}

export function withDraftSent(office: Office): Office {
  const text = office.draft.trim();
  const room = office.myRoom;
  if (text === '') {
    return office;
  }
  const said = withTalk(office, room, ME, text);
  return { ...said, draft: '', reply: { left: REPLY_TICKS, room } };
}

export function hasCompanyTyping(office: Office) {
  const { reply, myRoom } = office;
  if (reply?.room !== myRoom) {
    return false;
  }
  return peopleIn(office, myRoom).length > 0;
}

function withWalk(office: Office): Office {
  const moves = MOVES.filter((move) => move.tick === office.tick);
  const people = office.people.map((person) => {
    const move = moves.find((candidate) => candidate.person === person.id);
    if (!move) {
      return person;
    }
    return { ...person, room: move.room };
  });
  return { ...office, people };
}

function withKnockAnswered(office: Office): Office {
  const { knock } = office;
  if (knock === null) {
    return office;
  }
  if (knock > 1) {
    return { ...office, knock: knock - 1 };
  }
  return arrivedIn(office, 'focus');
}

function withTalkAnswered(office: Office): Office {
  const { reply } = office;
  if (!reply) {
    return office;
  }
  const { left, room } = reply;
  if (left > 1) {
    return { ...office, reply: { left: left - 1, room } };
  }
  const answered = { ...office, reply: null };
  const [person] = peopleIn(office, room);
  if (!person) {
    return answered;
  }
  return withTalk(answered, room, person.name, 'Good point, let me look at it');
}

function withCallSecond(office: Office): Office {
  if (office.call === null) {
    return office;
  }
  return { ...office, call: office.call + 1 };
}

export function withTick(office: Office): Office {
  const tick = (office.tick + 1) % LOOP_TICKS;
  const walked = withWalk({ ...office, tick });
  const knocked = withKnockAnswered(walked);
  const answered = withTalkAnswered(knocked);
  return withCallSecond(answered);
}

export function clockOf(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

export function peopleTextOf(count: number) {
  if (count === 0) {
    return 'Empty';
  }
  if (count === 1) {
    return '1 person';
  }
  return `${count} people`;
}

import { FIRST_MESSAGES, FIRST_ROOMS, ME, PEOPLE, REPLIES } from './data';

const SHORTEST_VOICE = 1;

export const VOICE_BARS = 32;

export type Presence = 'active' | 'away' | 'busy' | 'offline';

export type ReactionKind = 'like' | 'love' | 'smile' | 'done';

export type Reaction = {
  kind: ReactionKind;
  people: readonly number[];
};

export type Body =
  { kind: 'text'; text: string } | { kind: 'voice'; seconds: number };

export type Message = {
  id: number;
  room: number;
  parent: number | null;
  author: number;
  time: string;
  body: Body;
  reactions: readonly Reaction[];
};

export type Room = {
  id: number;
  name: string;
  topic: string;
  person: number | null;
  unread: number;
  draft: string;
};

type Playing = {
  message: number;
  elapsed: number;
};

type Awaited = {
  room: number;
  parent: number | null;
  author: number;
  turn: number;
};

export type Place = 'room' | 'thread';

export type Chat = {
  rooms: readonly Room[];
  messages: readonly Message[];
  open: number;
  thread: number | null;
  threadDraft: string;
  query: string;
  presence: Presence;
  playing: Playing | null;
  isPlaying: boolean;
  recording: number | null;
  awaited: Awaited | null;
  newFrom: number | null;
  found: number | null;
  isChatting: boolean;
  message: string;
  nextId: number;
  turn: number;
};

export const REACTIONS: readonly ReactionKind[] = [
  'like',
  'love',
  'smile',
  'done',
];

export const PRESENCES: readonly Presence[] = [
  'active',
  'away',
  'busy',
  'offline',
];

export const REACTION_NAMES: Record<ReactionKind, string> = {
  like: 'Like',
  love: 'Love',
  smile: 'Smile',
  done: 'Done',
};

export const PRESENCE_NAMES: Record<Presence, string> = {
  active: 'Active',
  away: 'Away',
  busy: 'Do not disturb',
  offline: 'Offline',
};

export function clockOf(seconds: number) {
  const whole = Math.floor(Math.max(seconds, 0));
  const minutes = Math.floor(whole / 60);
  const rest = String(whole % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

export function voiceHeightOf(message: number, bar: number) {
  const place = bar + message * 1.7;
  const slow = Math.abs(Math.sin(place * 0.55));
  const quick = Math.abs(Math.cos(place * 1.9));
  const height = 0.22 + slow * 0.45 + quick * 0.33;
  return height.toFixed(2);
}

export type TextPart = {
  isMention: boolean;
  text: string;
};

export function textPartsOf(text: string) {
  const parts: TextPart[] = [];
  const words = text.match(/[^ ]* |[^ ]+$/g) ?? [];
  for (const word of words) {
    const isMention = word.startsWith('@') && word.trim().length > 1;
    const last = parts.at(-1);
    const joins = last !== undefined && !last.isMention && !isMention;
    if (joins) {
      last.text += word;
      continue;
    }
    parts.push({ isMention, text: word });
  }
  return parts;
}

export function previewOf(message: Message) {
  const { body } = message;
  if (body.kind === 'text') {
    return body.text;
  }
  return `Voice message, ${clockOf(body.seconds)}`;
}

function nameOf(person: number) {
  if (person === ME) {
    return 'You';
  }
  return PEOPLE[person].name;
}

export function namesOf(people: readonly number[]) {
  return people.map(nameOf).join(', ');
}

export function firstChat(): Chat {
  return {
    rooms: FIRST_ROOMS.map((room) => ({ ...room, draft: '' })),
    messages: FIRST_MESSAGES,
    open: 1,
    thread: 2,
    threadDraft: '',
    query: '',
    presence: 'active',
    playing: null,
    isPlaying: false,
    recording: null,
    awaited: null,
    newFrom: null,
    found: null,
    isChatting: false,
    message: '',
    nextId: 100,
    turn: 0,
  };
}

function roomOf(chat: Chat, id: number) {
  return chat.rooms.find((room) => room.id === id);
}

export function openRoomOf(chat: Chat) {
  return roomOf(chat, chat.open);
}

function changeRoom(chat: Chat, id: number, change: Partial<Room>): Chat {
  const rooms = chat.rooms.map((room) => {
    if (room.id !== id) {
      return room;
    }
    return { ...room, ...change };
  });
  return { ...chat, rooms };
}

export function messageOf(chat: Chat, id: number | null) {
  return chat.messages.find((message) => message.id === id);
}

export function presenceOf(chat: Chat, person: number) {
  if (person === ME) {
    return chat.presence;
  }
  return PEOPLE[person].presence;
}

export function roomMessagesOf(chat: Chat) {
  return chat.messages.filter((message) => {
    const isHere = message.room === chat.open;
    return isHere && message.parent === null;
  });
}

export function repliesTo(chat: Chat, parent: number) {
  return chat.messages.filter((message) => message.parent === parent);
}

/** Tells whether the message at this place follows one of the same author, so it needs no name again. */
export function isGroupedAt(
  chat: Chat,
  messages: readonly Message[],
  index: number
) {
  const before = messages[index - 1];
  const message = messages[index];
  if (!before) {
    return false;
  }
  const isFirstNew = chat.newFrom === message.id;
  return message.author === before.author && !isFirstNew;
}

export function hitsOf(chat: Chat) {
  const query = chat.query.trim().toLowerCase();
  if (query === '') {
    return [];
  }
  const hits = chat.messages.filter((message) => {
    const text = previewOf(message).toLowerCase();
    const author = PEOPLE[message.author].name.toLowerCase();
    return text.includes(query) || author.includes(query);
  });
  return hits.reverse();
}

export function roomLabelOf(chat: Chat, id: number) {
  const room = roomOf(chat, id);
  if (!room) {
    return '';
  }
  if (room.person !== null) {
    return room.name;
  }
  return `#${room.name}`;
}

export function show(chat: Chat, id: number): Chat {
  const unread = roomOf(chat, id)?.unread ?? 0;
  const shown: Chat = {
    ...chat,
    open: id,
    thread: null,
    found: null,
    query: '',
    isChatting: true,
    recording: null,
  };
  const messages = roomMessagesOf(shown);
  const read = Math.max(messages.length - unread, 0);
  const newFrom = messages[read]?.id ?? null;
  return changeRoom({ ...shown, newFrom }, id, { unread: 0 });
}

function stepOf(isDown: boolean) {
  if (isDown) {
    return 1;
  }
  return -1;
}

export function stepRoom(chat: Chat, isDown: boolean) {
  const index = chat.rooms.findIndex((room) => room.id === chat.open);
  const target = chat.rooms[index + stepOf(isDown)];
  if (!target) {
    return chat;
  }
  return show(chat, target.id);
}

export function goToHit(chat: Chat, id: number): Chat {
  const message = messageOf(chat, id);
  if (!message) {
    return chat;
  }
  const shown = show(chat, message.room);
  return { ...shown, newFrom: null, thread: message.parent, found: id };
}

export function openThread(chat: Chat, id: number): Chat {
  return { ...chat, thread: id, threadDraft: '' };
}

export function draftOf(chat: Chat, place: Place) {
  if (place === 'thread') {
    return chat.threadDraft;
  }
  return openRoomOf(chat)?.draft ?? '';
}

export function write(chat: Chat, place: Place, text: string): Chat {
  if (place === 'thread') {
    return { ...chat, threadDraft: text };
  }
  return changeRoom(chat, chat.open, { draft: text });
}

function post(
  chat: Chat,
  message: Pick<Message, 'author' | 'room' | 'parent' | 'body'>
): Chat {
  const id = chat.nextId + 1;
  const posted: Message = { ...message, id, time: 'Now', reactions: [] };
  return { ...chat, nextId: id, messages: [...chat.messages, posted] };
}

const OTHERS = [1, 3] as const;

function answererOf(chat: Chat, parent: number | null) {
  const person = openRoomOf(chat)?.person ?? null;
  if (person !== null) {
    return person;
  }
  const asked = messageOf(chat, parent)?.author ?? ME;
  if (asked !== ME) {
    return asked;
  }
  return OTHERS[chat.turn % OTHERS.length];
}

function awaitReply(chat: Chat, parent: number | null): Chat {
  const author = answererOf(chat, parent);
  const isReachable = PEOPLE[author].presence === 'active';
  const isFree = chat.awaited === null;
  const willAnswer = isReachable && isFree;
  if (!willAnswer) {
    return chat;
  }
  const awaited = { room: chat.open, parent, author, turn: chat.turn };
  return { ...chat, awaited, turn: chat.turn + 1 };
}

function parentOf(chat: Chat, place: Place) {
  if (place === 'thread') {
    return chat.thread;
  }
  return null;
}

export function send(chat: Chat, place: Place) {
  const text = draftOf(chat, place).trim();
  if (text === '') {
    return chat;
  }
  const parent = parentOf(chat, place);
  const emptied = write(chat, place, '');
  const posted = post(emptied, {
    author: ME,
    room: chat.open,
    parent,
    body: { kind: 'text', text },
  });
  return awaitReply({ ...posted, newFrom: null, found: null }, parent);
}

function countUnread(chat: Chat, id: number) {
  const unread = roomOf(chat, id)?.unread ?? 0;
  return changeRoom(chat, id, { unread: unread + 1 });
}

export function receive(chat: Chat): Chat {
  const { awaited } = chat;
  if (!awaited) {
    return chat;
  }
  const { room, parent, author, turn } = awaited;
  const text = REPLIES[turn % REPLIES.length];
  const posted = post(chat, {
    author,
    room,
    parent,
    body: { kind: 'text', text },
  });
  const message = `${PEOPLE[author].name}: ${text}`;
  const received: Chat = { ...posted, awaited: null, message };
  const isElsewhere = room !== chat.open;
  if (isElsewhere) {
    return countUnread(received, room);
  }
  return received;
}

/** The name of whoever is typing here, or undefined. */
export function typingIn(chat: Chat, place: Place) {
  const { awaited } = chat;
  if (!awaited || awaited.room !== chat.open) {
    return undefined;
  }
  const isInThread = awaited.parent !== null;
  const isShownThread = awaited.parent === chat.thread;
  const isInPlace: Record<Place, boolean> = {
    room: !isInThread,
    thread: isInThread && isShownThread,
  };
  if (!isInPlace[place]) {
    return undefined;
  }
  return PEOPLE[awaited.author].name;
}

function togglePerson(people: readonly number[], person: number) {
  if (people.includes(person)) {
    return people.filter((other) => other !== person);
  }
  return [...people, person];
}

function toggleReaction(
  reactions: readonly Reaction[],
  kind: ReactionKind
): readonly Reaction[] {
  const isGiven = reactions.some((reaction) => reaction.kind === kind);
  if (!isGiven) {
    return [...reactions, { kind, people: [ME] }];
  }
  const toggled = reactions.map((reaction) => {
    if (reaction.kind !== kind) {
      return reaction;
    }
    return { kind, people: togglePerson(reaction.people, ME) };
  });
  return toggled.filter((reaction) => reaction.people.length > 0);
}

export function react(chat: Chat, id: number, kind: ReactionKind): Chat {
  const messages = chat.messages.map((message) => {
    if (message.id !== id) {
      return message;
    }
    const reactions = toggleReaction(message.reactions, kind);
    return { ...message, reactions };
  });
  return { ...chat, messages };
}

export function deleteMessage(chat: Chat, id: number): Chat {
  const messages = chat.messages.filter((message) => {
    const isDeleted = message.id === id;
    const isReply = message.parent === id;
    return !isDeleted && !isReply;
  });
  const deleted: Chat = { ...chat, messages, message: 'Message deleted' };
  if (chat.thread === id) {
    return { ...deleted, thread: null };
  }
  return deleted;
}

export function voiceSecondsOf(chat: Chat, id: number) {
  const body = messageOf(chat, id)?.body;
  if (body?.kind === 'voice') {
    return body.seconds;
  }
  return 0;
}

export function heardOf(chat: Chat, id: number) {
  if (chat.playing?.message === id) {
    return chat.playing.elapsed;
  }
  return 0;
}

export function isSounding(chat: Chat, id: number) {
  return chat.isPlaying && chat.playing?.message === id;
}

export function toggleVoice(chat: Chat, id: number): Chat {
  if (chat.playing?.message === id) {
    return { ...chat, isPlaying: !chat.isPlaying };
  }
  return { ...chat, playing: { message: id, elapsed: 0 }, isPlaying: true };
}

export function seekVoice(chat: Chat, id: number, part: number): Chat {
  const elapsed = voiceSecondsOf(chat, id) * part;
  return { ...chat, playing: { message: id, elapsed } };
}

function tickRecording(chat: Chat, seconds: number): Chat {
  if (chat.recording === null) {
    return chat;
  }
  return { ...chat, recording: chat.recording + seconds };
}

function tickPlaying(chat: Chat, seconds: number): Chat {
  const { playing, isPlaying } = chat;
  if (!isPlaying || !playing) {
    return chat;
  }
  const elapsed = playing.elapsed + seconds;
  const hasEnded = elapsed >= voiceSecondsOf(chat, playing.message);
  if (hasEnded) {
    return { ...chat, playing: null, isPlaying: false };
  }
  return { ...chat, playing: { ...playing, elapsed } };
}

export function tick(chat: Chat, seconds: number) {
  const recorded = tickRecording(chat, seconds);
  return tickPlaying(recorded, seconds);
}

export function startVoice(chat: Chat): Chat {
  return { ...chat, isPlaying: false, recording: 0 };
}

export function sendVoice(chat: Chat): Chat {
  const { recording } = chat;
  if (recording === null) {
    return chat;
  }
  const stopped: Chat = { ...chat, recording: null };
  const isTooShort = recording < SHORTEST_VOICE;
  if (isTooShort) {
    return { ...stopped, message: 'Too short to send' };
  }
  const posted = post(stopped, {
    author: ME,
    room: chat.open,
    parent: null,
    body: { kind: 'voice', seconds: Math.floor(recording) },
  });
  return awaitReply(posted, null);
}

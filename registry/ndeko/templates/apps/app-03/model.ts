import {
  HARVEST,
  PAST_MEETINGS,
  SPEAKERS,
  WALKTHROUGH,
  type Line,
  type PastMeeting,
  type Talk,
  type Task,
} from './data';

const WORDS_PER_SECOND = 2.8;

export type Phase = 'idle' | 'recording' | 'paused' | 'writing';

export type Tab = 'transcript' | 'notes';

export type Action = Task & {
  id: number;
  isDone: boolean;
};

export type Meeting = {
  id: number;
  title: string;
  when: string;
  talk: Talk;
  heard: number;
  isFinished: boolean;
  actions: readonly Action[];
  marks: readonly number[];
  guests: readonly string[];
  isLinkOn: boolean;
};

export type Spoken = {
  line: Line;
  text: string;
  isMarked: boolean;
};

export type Share = {
  speaker: number;
  percent: number;
};

export type Recorder = {
  meetings: readonly Meeting[];
  open: number;
  live: number | null;
  phase: Phase;
  tab: Tab;
  query: string;
  speaker: number | null;
  focused: number | null;
  isListOpen: boolean;
  isSharing: boolean;
  isDiscarding: boolean;
  message: string;
  nextId: number;
};

export function clockOf(seconds: number) {
  const whole = Math.floor(Math.max(seconds, 0));
  const minutes = String(Math.floor(whole / 60)).padStart(2, '0');
  const rest = String(whole % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

function wordsHeard(line: Line, heard: number) {
  const spent = heard - line.at;
  const count = Math.floor(spent * WORDS_PER_SECOND) + 1;
  const words = line.text.split(' ');
  return words.slice(0, count).join(' ');
}

function actionsOf(talk: Talk, done: number): Action[] {
  return talk.actions.map((task, id) => ({ ...task, id, isDone: id < done }));
}

function actionsHeard(talk: Talk, points: number) {
  const actions = actionsOf(talk, 0);
  const hasAll = points === talk.summary.length;
  if (hasAll) {
    return actions;
  }
  return actions.slice(0, points);
}

function pastMeeting(past: PastMeeting, index: number): Meeting {
  return {
    id: index + 2,
    title: past.talk.title,
    when: past.when,
    talk: past.talk,
    heard: past.seconds,
    isFinished: true,
    actions: actionsOf(past.talk, past.done),
    marks: [],
    guests: ['maren@ferncourt.example'],
    isLinkOn: false,
  };
}

function liveMeeting(id: number, talk: Talk): Meeting {
  return {
    id,
    title: talk.title,
    when: 'Now',
    talk,
    heard: 0,
    isFinished: false,
    actions: [],
    marks: [],
    guests: [],
    isLinkOn: false,
  };
}

export function firstRecorder(): Recorder {
  const live = { ...liveMeeting(1, HARVEST), heard: 58, marks: [39] };
  return {
    meetings: [live, ...PAST_MEETINGS.map(pastMeeting)],
    open: 1,
    live: 1,
    phase: 'paused',
    tab: 'transcript',
    query: '',
    speaker: null,
    focused: null,
    isListOpen: false,
    isSharing: false,
    isDiscarding: false,
    message: '',
    nextId: 10,
  };
}

export function emailProblemOf(typed: string, guests: readonly string[]) {
  const email = typed.trim().toLowerCase();
  if (email === '') {
    return 'Type an email address';
  }
  const at = email.indexOf('@');
  if (at === -1) {
    return 'An email address needs an @';
  }
  const domain = email.slice(at + 1);
  const hasDot = domain.includes('.') && !domain.endsWith('.');
  const isWhole = at > 0 && hasDot;
  if (!isWhole) {
    return 'This address looks unfinished';
  }
  if (guests.includes(email)) {
    return 'This person already has access';
  }
  return null;
}

function nextLineAt(meeting: Meeting, at: number) {
  const later = meeting.talk.lines.find((line) => line.at > at);
  return later?.at ?? Infinity;
}

function spokenLine(meeting: Meeting, line: Line): Spoken {
  const until = nextLineAt(meeting, line.at);
  const isMarked = meeting.marks.some(
    (mark) => mark >= line.at && mark < until
  );
  return { line, text: wordsHeard(line, meeting.heard), isMarked };
}

export function spokenIn(meeting: Meeting, speaker: number | null) {
  const heard = meeting.talk.lines.filter((line) => line.at <= meeting.heard);
  const chosen = heard.filter(
    (line) => speaker === null || line.speaker === speaker
  );
  return chosen.map((line) => spokenLine(meeting, line));
}

export function sharesOf(meeting: Meeting): Share[] {
  const totals = SPEAKERS.map(() => 0);
  let all = 0;
  for (const said of spokenIn(meeting, null)) {
    const words = said.text.split(' ').length;
    totals[said.line.speaker] += words;
    all += words;
  }
  const shares = totals.map((words, speaker) => ({
    speaker,
    percent: (words / all) * 100,
  }));
  return shares.filter((share) => totals[share.speaker] > 0);
}

export function pointsOf(meeting: Meeting) {
  return meeting.talk.summary.filter((point) => point.at <= meeting.heard);
}

export function openActionsOf(meeting: Meeting) {
  return meeting.actions.filter((action) => !action.isDone).length;
}

export function linkOf(meeting: Meeting) {
  return `https://earshot.example/m/${meeting.id}`;
}

export function openMeetingOf(recorder: Recorder) {
  return recorder.meetings.find((meeting) => meeting.id === recorder.open);
}

function liveMeetingOf(recorder: Recorder) {
  return recorder.meetings.find((meeting) => meeting.id === recorder.live);
}

export function liveSecondsOf(recorder: Recorder) {
  return liveMeetingOf(recorder)?.heard ?? 0;
}

export function isLiveOpen(recorder: Recorder) {
  return recorder.live === recorder.open;
}

export function listedOf(recorder: Recorder) {
  const query = recorder.query.trim().toLowerCase();
  return recorder.meetings.filter((meeting) =>
    meeting.title.toLowerCase().includes(query)
  );
}

function withMeeting(
  recorder: Recorder,
  id: number | null,
  change: (meeting: Meeting) => Meeting
): Recorder {
  const meetings = recorder.meetings.map((meeting) => {
    if (meeting.id !== id) {
      return meeting;
    }
    return change(meeting);
  });
  return { ...recorder, meetings };
}

export function show(recorder: Recorder, id: number): Recorder {
  return {
    ...recorder,
    open: id,
    speaker: null,
    focused: null,
    tab: 'transcript',
    isListOpen: false,
  };
}

export function start(recorder: Recorder): Recorder {
  if (recorder.phase !== 'idle') {
    return recorder;
  }
  const id = recorder.nextId;
  const started: Recorder = {
    ...recorder,
    meetings: [liveMeeting(id, WALKTHROUGH), ...recorder.meetings],
    live: id,
    phase: 'recording',
    message: 'Recording started',
    query: '',
    nextId: id + 1,
  };
  return show(started, id);
}

export function toggle(recorder: Recorder): Recorder {
  switch (recorder.phase) {
    case 'idle':
      return start(recorder);
    case 'recording':
      return { ...recorder, phase: 'paused', message: 'Recording paused' };
    case 'paused':
      return { ...recorder, phase: 'recording', message: 'Recording resumed' };
    case 'writing':
      return recorder;
  }
}

export function tick(recorder: Recorder, seconds: number) {
  return withMeeting(recorder, recorder.live, (meeting) => ({
    ...meeting,
    heard: meeting.heard + seconds,
  }));
}

function isUnderWay({ phase }: Recorder) {
  return phase === 'recording' || phase === 'paused';
}

function withMark(marks: readonly number[], at: number) {
  if (marks.includes(at)) {
    return marks;
  }
  return [...marks, at];
}

export function mark(recorder: Recorder): Recorder {
  if (!isUnderWay(recorder)) {
    return recorder;
  }
  const seconds = liveSecondsOf(recorder);
  const at = Math.floor(seconds);
  const marked = withMeeting(recorder, recorder.live, (meeting) => ({
    ...meeting,
    marks: withMark(meeting.marks, at),
  }));
  return { ...marked, message: `Moment marked at ${clockOf(seconds)}` };
}

export function stop(recorder: Recorder): Recorder {
  if (!isUnderWay(recorder)) {
    return recorder;
  }
  return {
    ...recorder,
    phase: 'writing',
    message: 'Recording stopped. Writing the summary.',
  };
}

export function finish(recorder: Recorder): Recorder {
  const finished = withMeeting(recorder, recorder.live, (meeting) => ({
    ...meeting,
    isFinished: true,
    when: 'Today',
    actions: actionsHeard(meeting.talk, pointsOf(meeting).length),
  }));
  return {
    ...finished,
    live: null,
    phase: 'idle',
    message: 'The summary is ready',
  };
}

export function discard(recorder: Recorder): Recorder {
  const closed = { ...recorder, isDiscarding: false };
  if (recorder.live === null) {
    return closed;
  }
  const meetings = recorder.meetings.filter(
    (meeting) => meeting.id !== recorder.live
  );
  const discarded: Recorder = {
    ...closed,
    meetings,
    live: null,
    phase: 'idle',
    message: 'Recording discarded',
  };
  const first = meetings.at(0);
  if (!first) {
    return discarded;
  }
  return show(discarded, first.id);
}

export function rename(recorder: Recorder, title: string) {
  return withMeeting(recorder, recorder.open, (meeting) => ({
    ...meeting,
    title,
  }));
}

export function toggleSpeaker(recorder: Recorder, speaker: number): Recorder {
  if (recorder.speaker === speaker) {
    return { ...recorder, speaker: null, focused: null };
  }
  return { ...recorder, speaker, focused: null };
}

export function focusMoment(recorder: Recorder, at: number): Recorder {
  return { ...recorder, speaker: null, focused: at, tab: 'transcript' };
}

export function toggleAction(recorder: Recorder, id: number) {
  return withMeeting(recorder, recorder.open, (meeting) => {
    const actions = meeting.actions.map((action) => {
      if (action.id !== id) {
        return action;
      }
      return { ...action, isDone: !action.isDone };
    });
    return { ...meeting, actions };
  });
}

export function invite(recorder: Recorder, typed: string): Recorder {
  const email = typed.trim().toLowerCase();
  const invited = withMeeting(recorder, recorder.open, (meeting) => ({
    ...meeting,
    guests: [...meeting.guests, email],
  }));
  return { ...invited, message: `${email} can now read this meeting` };
}

export function uninvite(recorder: Recorder, email: string) {
  return withMeeting(recorder, recorder.open, (meeting) => ({
    ...meeting,
    guests: meeting.guests.filter((guest) => guest !== email),
  }));
}

export function setLink(recorder: Recorder, isLinkOn: boolean) {
  return withMeeting(recorder, recorder.open, (meeting) => ({
    ...meeting,
    isLinkOn,
  }));
}

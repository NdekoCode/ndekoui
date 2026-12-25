'use client';

import { useId, useState } from 'react';

import { ChevronDownIcon, SearchIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';

import { AccountPanel } from './_parts/account-kit';

const ALL = 'all';

const ACTORS = [
  { value: ALL, label: 'Everyone' },
  { value: 'Ines Valcourt', label: 'Ines Valcourt' },
  { value: 'Oskar Lindqvist-Moreau', label: 'Oskar Lindqvist-Moreau' },
  { value: 'Priya Sandhill', label: 'Priya Sandhill' },
];

const DAYS = ['Today', 'Yesterday'];

const EVENT =
  'hover:bg-foreground/[0.03] focus-visible:ring-ring/25 flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-start transition-colors duration-150 outline-none focus-visible:ring-[3px] focus-visible:ring-inset sm:px-5';

const CHEVRON =
  'text-muted-foreground size-4 shrink-0 transition-transform duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

type Kind = 'all' | 'people' | 'security' | 'billing';

const KINDS: Segment<Kind>[] = [
  { value: ALL, label: 'All' },
  { value: 'people', label: 'People' },
  { value: 'security', label: 'Security' },
  { value: 'billing', label: 'Billing' },
];

type LogEvent = {
  id: string;
  day: string;
  time: string;
  kind: Kind;
  actor: string;
  text: string;
  before: string;
  after: string;
  place: string;
};

const EVENTS: LogEvent[] = [
  {
    id: 'ev-7',
    day: 'Today',
    time: '14:32',
    kind: 'people',
    actor: 'Ines Valcourt',
    text: 'changed the role of Tomas Reyle',
    before: 'Member',
    after: 'Viewer',
    place: 'Porto, 203.0.113.24',
  },
  {
    id: 'ev-6',
    day: 'Today',
    time: '11:08',
    kind: 'security',
    actor: 'Oskar Lindqvist-Moreau',
    text: 'created the API key Website build',
    before: 'No key',
    after: 'Read access',
    place: 'Ghent, 198.51.100.7',
  },
  {
    id: 'ev-5',
    day: 'Today',
    time: '09:15',
    kind: 'people',
    actor: 'Priya Sandhill',
    text: 'accepted the invitation',
    before: 'Pending',
    after: 'Member',
    place: 'Lisbon, 192.0.2.61',
  },
  {
    id: 'ev-4',
    day: 'Yesterday',
    time: '18:47',
    kind: 'security',
    actor: 'Ines Valcourt',
    text: 'made two-factor required',
    before: 'Optional',
    after: 'Required in 14 days',
    place: 'Porto, 203.0.113.24',
  },
  {
    id: 'ev-3',
    day: 'Yesterday',
    time: '16:20',
    kind: 'billing',
    actor: 'Ines Valcourt',
    text: 'changed the billing email',
    before: 'ines@fernhollow.example',
    after: 'accounts@fernhollow.example',
    place: 'Porto, 203.0.113.24',
  },
  {
    id: 'ev-2',
    day: 'Yesterday',
    time: '10:02',
    kind: 'people',
    actor: 'Oskar Lindqvist-Moreau',
    text: 'removed Lena Marsh',
    before: 'Viewer',
    after: 'No access',
    place: 'Ghent, 198.51.100.7',
  },
  {
    id: 'ev-1',
    day: 'Yesterday',
    time: '09:41',
    kind: 'security',
    actor: 'Priya Sandhill',
    text: 'added a passkey',
    before: 'Password only',
    after: 'Password or passkey',
    place: 'Lisbon, 192.0.2.61',
  },
];

function isPicked(filter: string, value: string) {
  return filter === ALL || filter === value;
}

function isFound(event: LogEvent, search: string) {
  const query = search.trim().toLowerCase();
  const sentence = `${event.actor} ${event.text}`;
  return sentence.toLowerCase().includes(query);
}

function chevronOf(isOpen: boolean) {
  if (isOpen) {
    return 'rotate-180';
  }
  return 'rotate-0';
}

type EventRowProps = {
  event: LogEvent;
  isOpen: boolean;
  onToggle: () => void;
};

function EventRow({ event, isOpen, onToggle }: EventRowProps) {
  const detailsId = useId();

  return (
    <li>
      <button
        type='button'
        aria-expanded={isOpen}
        aria-controls={detailsId}
        onClick={onToggle}
        className={EVENT}
      >
        <Avatar seed={event.actor} className='size-7 shrink-0' />
        <span className='min-w-0 flex-1 text-pretty'>
          <span className='font-medium'>{event.actor}</span> {event.text}
        </span>
        <time className='text-muted-foreground shrink-0 text-xs tabular-nums'>
          {event.time}
        </time>
        <ChevronDownIcon className={cn(CHEVRON, chevronOf(isOpen))} />
      </button>
      <Fold id={detailsId} open={isOpen}>
        <dl className='bg-foreground/[0.03] mx-4 mb-3 grid grid-cols-[4rem_minmax(0,1fr)] gap-x-3 gap-y-2 rounded-lg p-3 text-xs sm:mx-5'>
          <dt className='text-muted-foreground'>Before</dt>
          <dd className='break-words'>{event.before}</dd>
          <dt className='text-muted-foreground'>After</dt>
          <dd className='font-medium break-words'>{event.after}</dd>
          <dt className='text-muted-foreground'>From</dt>
          <dd className='tabular-nums'>{event.place}</dd>
        </dl>
      </Fold>
    </li>
  );
}

export default function AuthKit41() {
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<Kind>(ALL);
  const [actor, setActor] = useState(ALL);
  const [openId, setOpenId] = useState<string | null>('ev-7');
  const shown = EVENTS.filter((event) => isPicked(kind, event.kind))
    .filter((event) => isPicked(actor, event.actor))
    .filter((event) => isFound(event, search));
  const days = DAYS.map((day) => ({
    day,
    events: shown.filter((event) => event.day === day),
  }));
  const filledDays = days.filter(({ events }) => events.length > 0);

  function toggle(id: string) {
    if (openId === id) {
      setOpenId(null);
      return;
    }
    setOpenId(id);
  }

  function clear() {
    setSearch('');
    setKind(ALL);
    setActor(ALL);
  }

  return (
    <AccountPanel
      className='max-w-2xl'
      title='Audit log'
      line='Everything that changed in Fernhollow, kept for 90 days'
      action={
        <span
          aria-live='polite'
          className='text-muted-foreground text-xs tabular-nums'
        >
          {countOf(shown.length, 'event')}
        </span>
      }
    >
      <div className='flex flex-wrap items-center gap-2 px-4 pb-2 sm:px-5'>
        <div className='relative min-w-0 flex-1 basis-44'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute inset-y-0 start-2.5 my-auto size-4' />
          <Input
            type='search'
            aria-label='Search events'
            placeholder='Search events'
            value={search}
            onValueChange={setSearch}
            className='ps-8'
          />
        </div>
        <Select
          items={ACTORS}
          value={actor}
          onValueChange={(name) => setActor(name ?? ALL)}
        >
          <SelectTrigger aria-label='Person' className='w-40'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent align='end'>
            {ACTORS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Segments
          value={kind}
          segments={KINDS}
          label='Kind of event'
          className='w-full sm:w-auto'
          onValueChange={setKind}
        />
      </div>
      {shown.length === 0 && (
        <div
          role='status'
          className='bg-foreground/[0.03] mx-4 mt-1 mb-4 flex flex-col items-center gap-3 rounded-lg px-4 py-10 text-center sm:mx-5'
        >
          <p className='text-muted-foreground text-pretty'>
            No event matches these filters.
          </p>
          <Button variant='outline' onClick={clear}>
            Clear the filters
          </Button>
        </div>
      )}
      <div className='flex flex-col pb-2'>
        {filledDays.map(({ day, events }) => (
          <div key={day}>
            <h3 className='text-muted-foreground px-4 pt-3 pb-1 text-xs font-medium sm:px-5'>
              {day}
            </h3>
            <ul className='flex flex-col'>
              {events.map((event) => (
                <EventRow
                  key={event.id}
                  event={event}
                  isOpen={openId === event.id}
                  onToggle={() => toggle(event.id)}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </AccountPanel>
  );
}

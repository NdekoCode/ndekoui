'use client';

import {
  LogInIcon,
  PhoneIcon,
  SendIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { Face } from './face';
import {
  hasCompanyTyping,
  isFull,
  isQuiet,
  peopleIn,
  STATUS_LABELS,
  talksIn,
  withCallJoined,
  withDraftSent,
  withEntry,
  withKnockStopped,
  type OfficeProps,
  type Room,
} from './model';

type RoomProps = OfficeProps & {
  room: Room;
};

function RoomAction({ room, office, setOffice }: RoomProps) {
  const isMine = office.myRoom === room.id;
  const isKnocking = office.knock !== null;
  const isCalling = office.call !== null;
  const hasNoSeat = isFull(office, room);

  function enter() {
    setOffice((current) => withEntry(current, room.id));
  }

  if (!isMine && isKnocking) {
    return (
      <div className='flex items-center gap-2'>
        <p className='min-w-0 flex-1 text-[13px]'>Waiting for an answer</p>
        <Button
          variant='outline'
          size='sm'
          onClick={() => setOffice(withKnockStopped)}
        >
          Stop waiting
        </Button>
      </div>
    );
  }
  if (!isMine) {
    return (
      <Button disabled={hasNoSeat} onClick={enter}>
        <LogInIcon />
        {hasNoSeat && 'Room is full'}
        {!hasNoSeat && `Go to ${room.name}`}
      </Button>
    );
  }
  if (isQuiet(room.id)) {
    return (
      <p className='text-muted-foreground text-xs'>
        Calls are off in this room, messages still work.
      </p>
    );
  }
  if (isCalling) {
    return (
      <p className='text-primary-ink text-[13px] font-medium'>
        You are in the call
      </p>
    );
  }
  return (
    <Button onClick={() => setOffice(withCallJoined)}>
      <PhoneIcon />
      Join the call
    </Button>
  );
}

function RoomTalk({ room, office, setOffice }: RoomProps) {
  const talks = talksIn(office, room.id);
  const isMine = office.myRoom === room.id;
  const isTyping = isMine && hasCompanyTyping(office);
  const isBlank = office.draft.trim() === '';

  function changeDraft(draft: string) {
    setOffice((current) => ({ ...current, draft }));
  }

  function send(event: React.FormEvent) {
    event.preventDefault();
    setOffice(withDraftSent);
  }

  return (
    <section
      aria-label='Messages'
      className='flex min-h-0 flex-1 flex-col gap-3'
    >
      <h3 className='text-muted-foreground text-xs font-medium'>
        Said in this room
      </h3>
      <ul
        aria-live='polite'
        className='flex min-h-24 flex-1 flex-col gap-3 overflow-y-auto'
      >
        {talks.length === 0 && (
          <li className='text-muted-foreground text-[13px]'>
            Nothing yet today.
          </li>
        )}
        {talks.map((talk) => (
          <li
            key={talk.id}
            className='flex flex-col transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:translate-y-1 starting:opacity-0'
          >
            <span className='text-muted-foreground text-xs'>{talk.who}</span>
            <span className='text-[13px] wrap-anywhere'>{talk.text}</span>
          </li>
        ))}
        {isTyping && (
          <li className='text-muted-foreground text-xs'>Someone is typing</li>
        )}
      </ul>
      {isMine && (
        <form
          onSubmit={send}
          onKeyDown={(event) => event.stopPropagation()}
          className='flex gap-1.5'
        >
          <Input
            aria-label='Write to the room'
            placeholder='Write to the room'
            autoComplete='off'
            value={office.draft}
            onValueChange={changeDraft}
          />
          <Button
            type='submit'
            variant='outline'
            size='icon'
            disabled={isBlank}
            aria-label='Send'
          >
            <SendIcon />
          </Button>
        </form>
      )}
    </section>
  );
}

type RoomPanelProps = RoomProps & {
  onClose: () => void;
};

export function RoomPanel({
  room,
  office,
  setOffice,
  onClose,
}: RoomPanelProps) {
  const people = peopleIn(office, room.id);

  return (
    <div className='flex h-full min-h-0 flex-col gap-4 p-4'>
      <div className='flex items-start gap-2'>
        <div className='min-w-0 flex-1'>
          <h2 className='truncate text-base font-semibold'>{room.name}</h2>
          <p className='text-muted-foreground text-xs'>{room.hint}</p>
        </div>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Close the room details'
          onClick={onClose}
        >
          <XIcon />
        </Button>
      </div>
      <RoomAction room={room} office={office} setOffice={setOffice} />
      {people.length > 0 && (
        <ul
          aria-label='People in this room'
          className='flex max-h-44 flex-col gap-2.5 overflow-y-auto'
        >
          {people.map((person) => (
            <li key={person.id} className='flex items-center gap-2.5'>
              <Face name={person.name} status={person.status} />
              <div className='min-w-0 flex-1'>
                <p className='truncate text-[13px] font-medium'>
                  {person.name}
                </p>
                <p className='text-muted-foreground truncate text-xs'>
                  {STATUS_LABELS[person.status]}, {person.doing}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <RoomTalk room={room} office={office} setOffice={setOffice} />
    </div>
  );
}

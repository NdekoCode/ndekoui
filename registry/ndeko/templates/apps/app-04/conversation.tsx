import { Fragment, useEffect } from 'react';

import { ChevronLeftIcon, HashIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';

import { Composer } from './composer';
import { PEOPLE } from './data';
import { focusLater, revealLater } from './dom';
import { MessageRow } from './message-row';
import {
  isGroupedAt,
  openRoomOf,
  roomLabelOf,
  roomMessagesOf,
  typingIn,
  type Chat,
  type Room,
} from './model';
import { Face, TypingNote } from './parts';
import type { Store } from './store';

function topicOf(room: Room) {
  if (room.person === null) {
    return room.topic;
  }
  return PEOPLE[room.person].role;
}

/** A found message inside a thread is shown by the thread, so the room stays at its last one. */
function targetOf(chat: Chat) {
  const last = roomMessagesOf(chat).at(-1)?.id;
  if (chat.thread !== null) {
    return last;
  }
  return chat.found ?? last;
}

function RoomHeader({ store, room }: { store: Store; room: Room }) {
  function leaveRoom() {
    store.act((chat) => ({ ...chat, isChatting: false }));
    focusLater('[aria-label="Channels and people"] [aria-current="page"]');
  }

  return (
    <header className='flex h-14 shrink-0 items-center gap-2 px-3 @4xl:px-5'>
      <Button
        variant='ghost'
        size='icon-sm'
        className='@4xl:hidden'
        aria-label='Back to the channels'
        onClick={leaveRoom}
      >
        <ChevronLeftIcon />
      </Button>
      {room.person === null && (
        <HashIcon className='text-muted-foreground size-4 shrink-0' />
      )}
      {room.person !== null && (
        <Face store={store} person={room.person} className='size-7' />
      )}
      <div className='min-w-0 flex-1'>
        <h1 className='truncate text-sm font-semibold'>{room.name}</h1>
        <p className='text-muted-foreground truncate text-xs'>
          {topicOf(room)}
        </p>
      </div>
    </header>
  );
}

function NewDivider() {
  return (
    <li className='flex items-center gap-3 px-3 pt-3'>
      <span className='bg-primary/30 h-px flex-1' />
      <span className='text-primary-ink text-xs font-medium'>
        New since your last visit
      </span>
      <span className='bg-primary/30 h-px flex-1' />
    </li>
  );
}

export function Conversation({ store }: { store: Store }) {
  const { chat } = store;
  const target = targetOf(chat);

  useEffect(() => {
    if (target === undefined) {
      return;
    }
    return revealLater(`[data-room-log] [data-message="${target}"]`);
  }, [target]);

  const room = openRoomOf(chat);
  if (!room) {
    return null;
  }
  const messages = roomMessagesOf(chat);
  const label = roomLabelOf(chat, room.id);

  return (
    <>
      <RoomHeader store={store} room={room} />
      <div className='min-h-0 flex-1 overflow-y-auto'>
        <div className='mx-auto flex min-h-full w-full max-w-3xl flex-col justify-end px-1 pt-6 pb-1 @4xl:px-3'>
          <ol
            data-room-log='true'
            aria-label={`Messages in ${label}`}
            className='flex flex-col'
          >
            {messages.map((message, index) => (
              <Fragment key={message.id}>
                {chat.newFrom === message.id && <NewDivider />}
                <MessageRow
                  store={store}
                  message={message}
                  isGrouped={isGroupedAt(chat, messages, index)}
                  hasThread
                />
              </Fragment>
            ))}
          </ol>
        </div>
      </div>
      <div className='mx-auto w-full max-w-3xl shrink-0 px-3 pb-3'>
        <TypingNote name={typingIn(chat, 'room')} />
        <Composer store={store} place='room' placeholder={`Message ${label}`} />
      </div>
    </>
  );
}

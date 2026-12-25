import { useEffect } from 'react';

import { countOf } from '@/registry/ndeko/lib/words';

import { Composer } from './composer';
import { revealLater } from './dom';
import { MessageRow } from './message-row';
import { isGroupedAt, messageOf, repliesTo, typingIn } from './model';
import { TypingNote } from './parts';
import type { Store } from './store';

export function ThreadPanel({
  store,
  parent,
}: {
  store: Store;
  parent: number;
}) {
  const { chat } = store;
  const replies = repliesTo(chat, parent);
  const target = chat.found ?? replies.at(-1)?.id;

  useEffect(() => {
    if (target === undefined) {
      return;
    }
    return revealLater(`[data-thread-log] [data-message="${target}"]`);
  }, [target]);

  const message = messageOf(chat, parent);
  if (!message) {
    return null;
  }

  return (
    <>
      <div
        data-thread-log='true'
        className='min-h-0 flex-1 overflow-y-auto px-1 pt-3 pb-2'
      >
        <ul>
          <MessageRow store={store} message={message} isGrouped={false} />
        </ul>
        <p className='text-muted-foreground px-3 pt-3 pb-1 text-xs tabular-nums'>
          {countOf(replies.length, 'reply', 'replies')}
        </p>
        <ol aria-label='Replies' className='flex flex-col'>
          {replies.map((reply, index) => (
            <MessageRow
              key={reply.id}
              store={store}
              message={reply}
              isGrouped={isGroupedAt(chat, replies, index)}
            />
          ))}
        </ol>
      </div>
      <div className='shrink-0 px-3 pb-3'>
        <TypingNote name={typingIn(chat, 'thread')} />
        <Composer store={store} place='thread' placeholder='Reply' />
      </div>
    </>
  );
}

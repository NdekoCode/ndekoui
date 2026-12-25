import { ArrowUpIcon, MicIcon, TrashIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { LevelBars } from '@/registry/ndeko/ui/level-bars';

import { focusLater, holdTyping } from './dom';
import {
  clockOf,
  draftOf,
  send,
  sendVoice,
  startVoice,
  write,
  type Place,
} from './model';
import type { Store } from './store';

const BOX =
  'bg-card hairline-ring ring-border has-[textarea:focus-visible]:ring-ring flex items-end gap-1 rounded-2xl p-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-shadow duration-150';

const FIELD =
  'col-start-1 row-start-1 max-h-40 min-w-0 px-2 py-1 text-[15px] leading-6 break-words whitespace-pre-wrap';

export const ROOM_FIELD = '[data-composer="room"]';

export const THREAD_FIELD = '[data-composer="thread"]';

const FIELD_LABELS: Record<Place, string> = {
  room: 'Message',
  thread: 'Reply in this thread',
};

export function closeThread(store: Store) {
  store.act((chat) => ({ ...chat, thread: null }));
  focusLater(ROOM_FIELD);
}

type VoiceRecorderProps = {
  store: Store;
  seconds: number;
};

function VoiceRecorder({ store, seconds }: VoiceRecorderProps) {
  function dropVoice() {
    store.act((chat) => ({ ...chat, recording: null }));
    focusLater(ROOM_FIELD);
  }

  function finishVoice() {
    store.act(sendVoice);
    focusLater(ROOM_FIELD);
  }

  return (
    <div role='group' aria-label='Voice message' className={BOX}>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Delete this voice message'
        onClick={dropVoice}
      >
        <TrashIcon />
      </Button>
      <div className='flex h-8 min-w-0 flex-1 items-center gap-3 px-1'>
        <span
          aria-hidden='true'
          className='bg-destructive size-2 shrink-0 rounded-full'
        />
        <span role='timer' className='w-9 text-[13px] tabular-nums'>
          {clockOf(seconds)}
        </span>
        <LevelBars
          isActive
          count={24}
          className='h-5 min-w-0 flex-1 overflow-hidden'
        />
      </div>
      <Button
        size='icon-sm'
        aria-label='Send this voice message'
        onClick={finishVoice}
      >
        <ArrowUpIcon />
      </Button>
    </div>
  );
}

type ComposerProps = {
  store: Store;
  place: Place;
  placeholder: string;
};

export function Composer({ store, place, placeholder }: ComposerProps) {
  const { chat, act } = store;
  const draft = draftOf(chat, place);
  const isEmpty = draft.trim() === '';
  const isRoom = place === 'room';

  function submit(event: React.SyntheticEvent) {
    event.preventDefault();
    act((chat) => send(chat, place));
  }

  function press(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!event.altKey) {
      holdTyping(event);
    }
    const isWriting = event.shiftKey || event.nativeEvent.isComposing;
    const sends = event.key === 'Enter' && !isWriting;
    const closes = event.key === 'Escape' && !isRoom;
    if (closes) {
      closeThread(store);
    }
    if (sends) {
      submit(event);
    }
  }

  function record() {
    act(startVoice);
    focusLater('[aria-label="Send this voice message"]');
  }

  if (isRoom && chat.recording !== null) {
    return <VoiceRecorder store={store} seconds={chat.recording} />;
  }

  return (
    <form className={BOX} onSubmit={submit}>
      <div className='grid min-w-0 flex-1 overflow-y-auto'>
        <span aria-hidden='true' className={cn(FIELD, 'invisible')}>
          {`${draft} `}
        </span>
        <textarea
          data-composer={place}
          rows={1}
          aria-label={FIELD_LABELS[place]}
          placeholder={placeholder}
          className={cn(
            FIELD,
            'placeholder:text-muted-foreground h-full w-full resize-none bg-transparent outline-none'
          )}
          value={draft}
          onChange={(event) => {
            const text = event.target.value;
            act((chat) => write(chat, place, text));
          }}
          onKeyDown={press}
        />
      </div>
      {isRoom && (
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          aria-label='Record a voice message'
          onClick={record}
        >
          <MicIcon />
        </Button>
      )}
      <Button type='submit' size='icon-sm' disabled={isEmpty} aria-label='Send'>
        <ArrowUpIcon />
      </Button>
    </form>
  );
}

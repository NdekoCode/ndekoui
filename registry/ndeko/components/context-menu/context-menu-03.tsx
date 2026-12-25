'use client';

import { useState, type SyntheticEvent } from 'react';

import {
  HeartIcon,
  PinIcon,
  PinOffIcon,
  QuoteIcon,
  ThumbsUpIcon,
  Trash2Icon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/registry/ndeko/ui/context-menu';
import { Input } from '@/registry/ndeko/ui/input';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-md flex-col gap-3 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const BUBBLE =
  'focus-visible:ring-ring/25 data-popup-open:bg-foreground/[0.08] w-fit max-w-full rounded-xl px-3 py-2 text-[13px] transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const MINE = 'bg-primary/[0.1]';

const THEIRS = 'bg-foreground/[0.05]';

const REACTION =
  'bg-foreground/[0.06] inline-flex h-5 items-center gap-1 rounded-sm px-1.5 text-xs tabular-nums transition-[scale,opacity] duration-150 ease-(--ease-out-strong) starting:scale-75 starting:opacity-0 motion-reduce:transition-none';

const ME = 'You';

const REACTION_ICONS = { like: ThumbsUpIcon, love: HeartIcon };

type Reaction = keyof typeof REACTION_ICONS;

type Message = {
  id: number;
  author: string;
  text: string;
  quote?: string;
  reaction?: Reaction;
  isPinned?: boolean;
};

const FIRST_MESSAGES: readonly Message[] = [
  {
    id: 1,
    author: 'Imani Sorel',
    text: 'The venue confirmed the terrace for Thursday.',
  },
  { id: 2, author: ME, text: 'Great, I will send the guest count tonight.' },
  {
    id: 3,
    author: 'Oskar Lindt',
    text: 'They need it before 6 pm, with the two vegan menus.',
  },
];

function nextIdOf(messages: readonly Message[]) {
  const ids = messages.map((message) => message.id);
  return Math.max(0, ...ids) + 1;
}

function toggledOf(current: Reaction | undefined, picked: Reaction) {
  if (current === picked) {
    return undefined;
  }
  return picked;
}

function sideOf(isMine: boolean) {
  if (isMine) {
    return 'flex-row-reverse';
  }
  return 'flex-row';
}

function toneOf(isMine: boolean) {
  if (isMine) {
    return MINE;
  }
  return THEIRS;
}

function ReactionChip({ reaction }: { reaction: Reaction }) {
  const Icon = REACTION_ICONS[reaction];

  return (
    <span className={cn(REACTION, 'w-fit')}>
      <Icon className='size-3' />1
      <span className='sr-only'>reaction from you</span>
    </span>
  );
}

function PinLabel({ isPinned }: { isPinned: boolean }) {
  if (isPinned) {
    return (
      <>
        <PinOffIcon />
        Unpin
      </>
    );
  }
  return (
    <>
      <PinIcon />
      Pin to the top
    </>
  );
}

type MessageRowProps = {
  message: Message;
  onChange: (change: Partial<Message>) => void;
  onQuote: () => void;
  onDelete: () => void;
};

function MessageRow({ message, onChange, onQuote, onDelete }: MessageRowProps) {
  const { author, text, quote, reaction, isPinned = false } = message;
  const isMine = author === ME;

  function react(picked: Reaction) {
    onChange({ reaction: toggledOf(reaction, picked) });
  }

  return (
    <li className={cn('flex items-end gap-2', sideOf(isMine))}>
      <Avatar seed={author} className='size-6 shrink-0' />
      <ContextMenu>
        <ContextMenuTrigger className='flex max-w-[80%] min-w-0 flex-col gap-1'>
          <div tabIndex={0} className={cn(BUBBLE, toneOf(isMine))}>
            <p className='text-muted-foreground flex items-center gap-1 text-xs'>
              {author}
              {isPinned && (
                <>
                  <PinIcon className='size-3' />
                  <span className='sr-only'>Pinned</span>
                </>
              )}
            </p>
            {quote && (
              <p className='border-foreground/20 text-muted-foreground my-1 truncate border-s-2 ps-2 text-xs'>
                {quote}
              </p>
            )}
            <p className='text-pretty'>{text}</p>
          </div>
          {reaction && <ReactionChip reaction={reaction} />}
        </ContextMenuTrigger>
        <ContextMenuContent label='Message actions'>
          <ContextMenuItem onClick={() => react('like')}>
            <ThumbsUpIcon />
            Like
          </ContextMenuItem>
          <ContextMenuItem onClick={() => react('love')}>
            <HeartIcon />
            Love
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={onQuote}>
            <QuoteIcon />
            Quote in reply
          </ContextMenuItem>
          <ContextMenuItem onClick={() => onChange({ isPinned: !isPinned })}>
            <PinLabel isPinned={isPinned} />
          </ContextMenuItem>
          {isMine && (
            <>
              <ContextMenuSeparator />
              <ContextMenuItem variant='destructive' onClick={onDelete}>
                <Trash2Icon />
                Delete for everyone
              </ContextMenuItem>
            </>
          )}
        </ContextMenuContent>
      </ContextMenu>
    </li>
  );
}

export default function ContextMenu03() {
  const [messages, setMessages] = useState(FIRST_MESSAGES);
  const [quote, setQuote] = useState<string>();
  const [draft, setDraft] = useState('');
  const text = draft.trim();

  function update(id: number, change: Partial<Message>) {
    const next = messages.map((message) => {
      if (message.id !== id) {
        return message;
      }
      return { ...message, ...change };
    });
    setMessages(next);
  }

  function remove(id: number) {
    setMessages(messages.filter((message) => message.id !== id));
  }

  function send(event: SyntheticEvent) {
    event.preventDefault();
    if (!text) {
      return;
    }
    const message = { id: nextIdOf(messages), author: ME, text, quote };
    setMessages([...messages, message]);
    setDraft('');
    setQuote(undefined);
  }

  return (
    <section aria-label='Conversation' className={CARD}>
      <ul className='flex flex-col gap-3'>
        {messages.map((message) => (
          <MessageRow
            key={message.id}
            message={message}
            onChange={(change) => update(message.id, change)}
            onQuote={() => setQuote(message.text)}
            onDelete={() => remove(message.id)}
          />
        ))}
      </ul>
      <form className='flex flex-col gap-2' onSubmit={send}>
        {quote && (
          <div className='bg-foreground/[0.04] flex items-center gap-2 rounded-md py-1 ps-2.5 pe-1 transition-opacity duration-150 starting:opacity-0'>
            <p className='text-muted-foreground min-w-0 flex-1 truncate text-xs'>
              {quote}
            </p>
            <Button
              type='button'
              variant='ghost'
              size='icon-sm'
              aria-label='Remove the quote'
              onClick={() => setQuote(undefined)}
            >
              <XIcon />
            </Button>
          </div>
        )}
        <div className='flex gap-2'>
          <Input
            className='flex-1'
            aria-label='Reply'
            placeholder='Write a reply'
            value={draft}
            onValueChange={setDraft}
          />
          <Button type='submit' disabled={!text}>
            Send reply
          </Button>
        </div>
      </form>
    </section>
  );
}

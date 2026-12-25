'use client';

import { Fragment, useState } from 'react';

import {
  CheckIcon,
  MessageSquareIcon,
  RotateCcwIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { CARD, ENTER } from './_parts/surface';

const PASSAGE =
  'focus-visible:ring-ring/30 cursor-pointer rounded-[3px] outline-none transition-colors duration-150 hover:bg-foreground/[0.05] focus-visible:ring-[3px] data-noted:bg-warning/15 data-noted:hover:bg-warning/25 data-active:bg-warning/35 data-active:hover:bg-warning/35';

const THREAD =
  'bg-card hairline-ring ring-border flex flex-col gap-2.5 rounded-lg p-3 transition-shadow duration-150 data-active:shadow-md data-active:shadow-black/5 data-active:ring-foreground/20';

const QUOTED =
  'text-muted-foreground border-warning line-clamp-1 border-l-2 pl-2 text-xs';

const PASSAGES = [
  'The reading room opens in March, after the floor has dried.',
  'Forty seats, two long tables, and one quiet corner without power outlets.',
  'Visitors register once and keep the same card for the year.',
  'Phones stay in the lockers.',
  'Groups of more than eight ask for a slot a week before.',
  'We close at nine on weekdays and at five on Sundays.',
  'Late returns cost nothing, but we write to you every week until the book is back.',
];

const PARAGRAPHS = [
  [0, 1],
  [2, 3, 4],
  [5, 6],
];

const ME = 'Mira Solberg';

type Message = {
  author: string;
  text: string;
};

type Thread = {
  passage: number;
  messages: readonly Message[];
  isResolved: boolean;
};

type Tab = 'open' | 'resolved';

const FIRST_THREADS: readonly Thread[] = [
  {
    passage: 1,
    messages: [
      {
        author: 'Ilan Brandt',
        text: 'Is it forty with the chairs along the wall?',
      },
      {
        author: 'Noor Haddad',
        text: 'Thirty six without them. I would write thirty six.',
      },
    ],
    isResolved: false,
  },
  {
    passage: 3,
    messages: [
      { author: 'Noor Haddad', text: 'Can we say where the lockers are?' },
    ],
    isResolved: false,
  },
];

function threadOn(threads: readonly Thread[], passage: number | null) {
  return threads.find((thread) => thread.passage === passage);
}

function withThread(threads: readonly Thread[], changed: Thread) {
  const others = threads.filter(({ passage }) => passage !== changed.passage);
  const next = [...others, changed];
  return next.sort((first, second) => first.passage - second.passage);
}

function withMessage(
  threads: readonly Thread[],
  passage: number,
  text: string
) {
  const messages = threadOn(threads, passage)?.messages ?? [];
  const message = { author: ME, text: text.trim() };
  return withThread(threads, {
    passage,
    messages: [...messages, message],
    isResolved: false,
  });
}

function tabOf(isResolved: boolean): Tab {
  if (isResolved) {
    return 'resolved';
  }
  return 'open';
}

function emptyTextOf(tab: Tab) {
  if (tab === 'resolved') {
    return 'No resolved comment yet.';
  }
  return 'Every comment is resolved. Press a sentence to start a new one.';
}

type ReplyFormProps = {
  label: string;
  action: string;
  onSend: (text: string) => void;
};

function ReplyForm({ label, action, onSend }: ReplyFormProps) {
  const [draft, setDraft] = useState('');
  const isBlank = draft.trim() === '';

  function send() {
    setDraft('');
    if (!isBlank) {
      onSend(draft);
    }
  }

  return (
    <form
      className='flex flex-col gap-2'
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <Textarea
        className='min-h-9 py-1.5 text-[13px]'
        rows={1}
        aria-label={label}
        placeholder={label}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          const isSent = event.key === 'Enter' && !event.shiftKey;
          if (isSent) {
            event.preventDefault();
            send();
          }
        }}
      />
      {!isBlank && (
        <Button type='submit' size='sm' className={cn('self-end', ENTER)}>
          {action}
        </Button>
      )}
    </form>
  );
}

type ThreadCardProps = {
  thread: Thread;
  isActive: boolean;
  onFocus: () => void;
  onReply: (text: string) => void;
  onResolve: (isResolved: boolean) => void;
};

function ThreadCard({
  thread,
  isActive,
  onFocus,
  onReply,
  onResolve,
}: ThreadCardProps) {
  return (
    <li
      className={cn(THREAD, ENTER)}
      data-active={isActive || undefined}
      onClick={onFocus}
      onFocus={onFocus}
    >
      <p className={QUOTED}>{PASSAGES[thread.passage]}</p>
      {thread.messages.map((message, index) => (
        <div key={index} className='flex gap-2'>
          <Avatar seed={message.author} className='size-5' />
          <div className='flex min-w-0 flex-col'>
            <span className='text-xs font-medium'>{message.author}</span>
            <span className='text-[13px] break-words'>{message.text}</span>
          </div>
        </div>
      ))}
      {thread.isResolved && (
        <Button
          variant='outline'
          size='sm'
          className='self-start'
          onClick={() => onResolve(false)}
        >
          <RotateCcwIcon />
          Open again
        </Button>
      )}
      {!thread.isResolved && (
        <>
          <ReplyForm label='Reply' action='Send reply' onSend={onReply} />
          <Button
            variant='ghost'
            size='sm'
            className='text-muted-foreground self-start'
            onClick={() => onResolve(true)}
          >
            <CheckIcon />
            Resolve
          </Button>
        </>
      )}
    </li>
  );
}

export default function Editor05() {
  const [threads, setThreads] = useState(FIRST_THREADS);
  const [active, setActive] = useState<number | null>(1);
  const [tab, setTab] = useState<Tab>('open');
  const open = threads.filter((thread) => !thread.isResolved);
  const shown = threads.filter((thread) => tabOf(thread.isResolved) === tab);
  const resolvedCount = threads.length - open.length;
  const isNewPassage = active !== null && !threadOn(threads, active);
  const isEmpty = shown.length === 0 && !isNewPassage;
  const segments: Segment<Tab>[] = [
    { value: 'open', label: `Open ${open.length}` },
    { value: 'resolved', label: `Resolved ${resolvedCount}` },
  ];

  function pick(passage: number) {
    const thread = threadOn(threads, passage);
    setActive(passage);
    setTab(tabOf(thread?.isResolved ?? false));
  }

  function send(passage: number, text: string) {
    setThreads(withMessage(threads, passage, text));
  }

  return (
    <section
      aria-label='Commented text'
      className={cn(CARD, 'grid w-full max-w-4xl md:grid-cols-[1fr_19rem]')}
    >
      <div className='flex flex-col gap-4 p-6'>
        <h3 className='text-lg font-semibold'>House rules, second draft</h3>
        {PARAGRAPHS.map((passages, index) => (
          <p key={index} className='text-sm leading-7'>
            {passages.map((passage) => {
              const isActive = passage === active;
              const isNoted = threadOn(open, passage) !== undefined;
              return (
                <Fragment key={passage}>
                  <span
                    role='button'
                    tabIndex={0}
                    className={PASSAGE}
                    data-noted={isNoted || undefined}
                    data-active={isActive || undefined}
                    aria-pressed={isActive}
                    onClick={() => pick(passage)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        pick(passage);
                      }
                    }}
                  >
                    {PASSAGES[passage]}
                  </span>{' '}
                </Fragment>
              );
            })}
          </p>
        ))}
      </div>
      <aside
        aria-label='Comments'
        className='bg-foreground/[0.03] flex flex-col gap-3 rounded-b-xl p-3 md:rounded-l-none md:rounded-r-xl'
      >
        <Segments
          label='Comments shown'
          value={tab}
          segments={segments}
          onValueChange={setTab}
        />
        {isNewPassage && (
          <div key={active} className={cn(THREAD, ENTER)} data-active='true'>
            <p className={QUOTED}>{PASSAGES[active]}</p>
            <ReplyForm
              label='Comment on this sentence'
              action='Add comment'
              onSend={(text) => {
                send(active, text);
                setTab('open');
              }}
            />
          </div>
        )}
        {isEmpty && (
          <div className='text-muted-foreground flex flex-col items-center gap-2 px-4 py-10 text-center text-[13px] text-pretty'>
            <MessageSquareIcon className='size-4' />
            {emptyTextOf(tab)}
          </div>
        )}
        <ul className='flex flex-col gap-2'>
          {shown.map((thread) => (
            <ThreadCard
              key={thread.passage}
              thread={thread}
              isActive={thread.passage === active}
              onFocus={() => setActive(thread.passage)}
              onReply={(text) => send(thread.passage, text)}
              onResolve={(isResolved) => {
                setThreads(withThread(threads, { ...thread, isResolved }));
              }}
            />
          ))}
        </ul>
        <p
          className='text-muted-foreground mt-auto text-xs tabular-nums'
          role='status'
        >
          {countOf(open.length, 'open comment')}
        </p>
      </aside>
    </section>
  );
}

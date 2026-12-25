'use client';

import { Fragment, useState } from 'react';

import { SendIcon, UserRoundIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar, AvatarFallback } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';

import { Bubble, Thinking } from './_parts/bubble';
import {
  ENTER,
  HINT,
  PanelCard,
  WELL,
  useDelay,
  useSteps,
} from './_parts/panel';

const QUEUE_MS = 1_300;

const REPLY_MS = 1_600;

const AHEAD = 3;

const SUMMARY = [
  { label: 'Order', value: '2042, one lamp' },
  { label: 'Problem', value: 'The base arrived cracked' },
  { label: 'Already tried', value: 'Photo sent, refund refused by the form' },
];

const PERSON_REPLIES = [
  'I have your photo here, no need to send it again. A new base leaves today.',
  'Keep the cracked one, you do not have to send it back.',
];

const BOT_REPLY =
  'I can look up orders and answer simple questions. For the refund, ask for a person.';

const HELLO = 'Hello, Ida here. I read the summary, so you can skip the story.';

const RETURNED = 'I am back. Your order 2042 now shows a new base on its way.';

type Phase = 'bot' | 'waiting' | 'person' | 'returned';

const BOT_HEADER = { name: 'Assistant', role: 'Automatic replies' };

const HEADERS = {
  bot: BOT_HEADER,
  waiting: { name: 'Assistant', role: 'Looking for a person' },
  person: { name: 'Ida Holm', role: 'Support, a person' },
  returned: BOT_HEADER,
};

type Message = {
  isMine: boolean;
  text: string;
};

const FIRST_MESSAGES: Message[] = [
  {
    isMine: true,
    text: 'The lamp came with a cracked base and the form refuses a refund.',
  },
  {
    isMine: false,
    text: 'The form only takes parcels that were not opened, so I cannot approve this one. A person can.',
  },
];

function queueLineOf(ahead: number) {
  if (ahead === 0) {
    return 'You are next';
  }
  if (ahead === 1) {
    return 'One person before you';
  }
  return `${ahead} people before you`;
}

export default function Assistant12() {
  const [phase, setPhase] = useState<Phase>('bot');
  const [ahead, setAhead] = useState(AHEAD);
  const [messages, setMessages] = useState(FIRST_MESSAGES);
  const [answered, setAnswered] = useState(0);
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const { name, role } = HEADERS[phase];
  const isPerson = phase === 'person';
  const isWaiting = phase === 'waiting';
  const isWithBot = !isPerson && !isWaiting;
  const text = draft.trim();
  const canSend = text !== '' && !isTyping;

  function say(isMine: boolean, line: string) {
    setMessages((current) => [...current, { isMine, text: line }]);
  }

  useSteps(isWaiting, QUEUE_MS, () => {
    if (ahead > 0) {
      setAhead(ahead - 1);
      return;
    }
    setPhase('person');
    say(false, HELLO);
  });

  useDelay(isTyping, REPLY_MS, () => {
    setIsTyping(false);
    if (!isPerson) {
      say(false, BOT_REPLY);
      return;
    }
    setAnswered(answered + 1);
    say(false, PERSON_REPLIES[answered % PERSON_REPLIES.length]);
  });

  function send(event: React.FormEvent) {
    event.preventDefault();
    if (!canSend) {
      return;
    }
    say(true, text);
    setDraft('');
    setIsTyping(true);
  }

  function askPerson() {
    setAhead(AHEAD);
    setPhase('waiting');
  }

  function end() {
    setIsTyping(false);
    setAnswered(0);
    setPhase('returned');
    say(false, RETURNED);
  }

  return (
    <PanelCard
      className='max-w-md'
      title='Help with an order'
      note='Simulated queue and replies.'
    >
      <div className='flex items-center gap-2.5'>
        {isPerson && (
          <Avatar seed='ida-holm' className='size-8'>
            <AvatarFallback>IH</AvatarFallback>
          </Avatar>
        )}
        {!isPerson && <MeshTile seed='order-assistant' size='sm' />}
        <div aria-live='polite' className='min-w-0 flex-1'>
          <p className='text-[13px] font-medium'>{name}</p>
          <p className={HINT}>{role}</p>
        </div>
        {isPerson && (
          <Button size='sm' variant='outline' onClick={end}>
            End this chat
          </Button>
        )}
        {isWithBot && (
          <Button size='sm' variant='outline' onClick={askPerson}>
            <UserRoundIcon />
            Talk to a person
          </Button>
        )}
      </div>
      <div className='flex max-h-80 min-h-48 flex-col-reverse overflow-y-auto'>
        <div aria-live='polite' className='flex flex-col gap-3'>
          {messages.map((message, index) => (
            <Bubble key={index} isMine={message.isMine}>
              {message.text}
            </Bubble>
          ))}
          {isTyping && <Thinking label={`${name} is writing`} />}
        </div>
      </div>
      {isWaiting && (
        <div className={cn(WELL, ENTER, 'flex flex-col gap-3 p-3')}>
          <div className='flex items-center justify-between gap-2'>
            <span
              role='status'
              className='text-[13px] font-medium tabular-nums'
            >
              {queueLineOf(ahead)}
            </span>
            <Button size='sm' variant='ghost' onClick={() => setPhase('bot')}>
              <XIcon />
              Leave the queue
            </Button>
          </div>
          <p className={HINT}>The person will read this first:</p>
          <dl className='grid grid-cols-[5.5rem_minmax(0,1fr)] gap-y-1 text-xs'>
            {SUMMARY.map((entry) => (
              <Fragment key={entry.label}>
                <dt className='text-muted-foreground'>{entry.label}</dt>
                <dd>{entry.value}</dd>
              </Fragment>
            ))}
          </dl>
        </div>
      )}
      <form className='flex gap-1.5' onSubmit={send}>
        <Input
          value={draft}
          aria-label={`Message to ${name}`}
          placeholder='Write a message'
          onValueChange={setDraft}
        />
        <Button
          type='submit'
          size='icon'
          aria-label='Send message'
          disabled={!canSend}
          focusableWhenDisabled
        >
          <SendIcon />
        </Button>
      </form>
    </PanelCard>
  );
}

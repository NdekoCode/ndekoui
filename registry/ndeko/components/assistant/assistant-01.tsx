'use client';

import { useId, useState } from 'react';

import {
  MessageCircleIcon,
  MinusIcon,
  SendIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

import { Bubble, Thinking } from './_parts/bubble';
import { useDelay } from './_parts/panel';

const REPLY_MS = 1_500;

const STAGE =
  'bg-background hairline-ring ring-border relative h-[30rem] w-full min-w-0 max-w-3xl overflow-hidden rounded-xl';

const PANEL =
  'surface-raised absolute right-3 bottom-3 left-3 flex h-96 origin-bottom-right flex-col overflow-hidden rounded-xl transition-[opacity,scale,translate] duration-200 ease-(--ease-out-strong) motion-reduce:transition-opacity sm:left-auto sm:w-80';

const PANEL_HIDDEN =
  'pointer-events-none translate-y-2 scale-95 opacity-0 motion-reduce:translate-y-0 motion-reduce:scale-100';

const LAUNCHER =
  'absolute right-4 bottom-4 transition-[opacity,scale] duration-200 ease-(--ease-out-strong) motion-reduce:transition-opacity';

const REPLIES = [
  'The invoice for June went out on the third. It is still open.',
  'I can write a reminder. You read it before it leaves.',
  'Two other invoices are due this week. Both are under the usual amount.',
];

const ROWS = [
  { name: 'Halden Prints', state: 'Due 3 July', amount: '$420' },
  { name: 'Oak and Pine', state: 'Due 5 July', amount: '$96' },
  { name: 'Studio Fjord', state: 'Paid', amount: '$310' },
  { name: 'Nordlys Paper', state: 'Due 9 July', amount: '$184' },
  { name: 'Mill Street Cafe', state: 'Paid', amount: '$75' },
];

type Message = {
  isMine: boolean;
  text: string;
};

const FIRST_MESSAGES: Message[] = [
  {
    isMine: false,
    text: 'Ask me about anything on this page. You can fold me away while I work.',
  },
];

function nextReplyOf(messages: Message[]) {
  const asked = messages.filter((message) => message.isMine).length;
  const position = Math.max(asked - 1, 0);
  return REPLIES[position % REPLIES.length];
}

function launcherLabelOf(unread: number, isThinking: boolean) {
  if (unread > 0) {
    return countOf(unread, 'new reply', 'new replies');
  }
  if (isThinking) {
    return 'Writing a reply';
  }
  return 'Ask about this page';
}

export default function Assistant01() {
  const [isOpen, setIsOpen] = useState(true);
  const [messages, setMessages] = useState(FIRST_MESSAGES);
  const [draft, setDraft] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [unread, setUnread] = useState(0);
  const id = useId();
  const launcherId = `${id}-launcher`;
  const fieldId = `${id}-field`;
  const text = draft.trim();
  const canSend = text !== '' && !isThinking;

  useDelay(isThinking, REPLY_MS, () => {
    const reply = { isMine: false, text: nextReplyOf(messages) };
    setMessages([...messages, reply]);
    setIsThinking(false);
    if (!isOpen) {
      setUnread(unread + 1);
    }
  });

  function send(event: React.FormEvent) {
    event.preventDefault();
    if (!canSend) {
      return;
    }
    setMessages([...messages, { isMine: true, text }]);
    setDraft('');
    setIsThinking(true);
  }

  function hide() {
    setIsOpen(false);
    focusOn(launcherId);
  }

  function show() {
    setUnread(0);
    setIsOpen(true);
    focusOn(fieldId);
  }

  function closeOnEscape(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      hide();
    }
  }

  return (
    <div className={STAGE}>
      <div className='flex flex-col gap-4 p-5'>
        <h3 className='text-sm font-medium'>Invoices</h3>
        <ul className='flex flex-col gap-1'>
          {ROWS.map((row) => (
            <li
              key={row.name}
              className='bg-foreground/[0.03] flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px]'
            >
              <span className='min-w-0 flex-1 truncate'>{row.name}</span>
              <span className='text-muted-foreground text-xs'>{row.state}</span>
              <span className='w-12 text-right tabular-nums'>{row.amount}</span>
            </li>
          ))}
        </ul>
      </div>
      <div
        className={cn(
          LAUNCHER,
          isOpen && 'pointer-events-none scale-90 opacity-0'
        )}
        inert={isOpen}
      >
        <Button id={launcherId} size='lg' aria-expanded={false} onClick={show}>
          <MessageCircleIcon />
          <span aria-live='polite'>{launcherLabelOf(unread, isThinking)}</span>
        </Button>
      </div>
      <section
        aria-label='Assistant'
        inert={!isOpen}
        className={cn(PANEL, !isOpen && PANEL_HIDDEN)}
        onKeyDown={closeOnEscape}
      >
        <header className='flex items-center gap-2.5 px-3 pt-3 pb-2'>
          <MeshTile seed='page-assistant' size='sm' />
          <div className='min-w-0 flex-1'>
            <p className='text-[13px] font-medium'>Assistant</p>
            <p className='text-muted-foreground text-xs'>Reading: Invoices</p>
          </div>
          <Button
            size='icon-sm'
            variant='ghost'
            aria-label='Fold the assistant away'
            onClick={hide}
          >
            <MinusIcon />
          </Button>
        </header>
        <div className='flex min-h-0 flex-1 flex-col-reverse overflow-y-auto px-3 py-2'>
          <div aria-live='polite' className='flex flex-col gap-3'>
            {messages.map((message, index) => (
              <Bubble key={index} isMine={message.isMine}>
                {message.text}
              </Bubble>
            ))}
            {isThinking && <Thinking label='Writing' />}
          </div>
        </div>
        <form className='flex gap-1.5 p-3' onSubmit={send}>
          <Input
            id={fieldId}
            value={draft}
            aria-label='Message'
            placeholder='Ask about these invoices'
            onValueChange={setDraft}
          />
          <Button
            type='submit'
            size='icon'
            className='ms-auto'
            aria-label='Send message'
            disabled={!canSend}
            focusableWhenDisabled
          >
            <SendIcon />
          </Button>
        </form>
        <p className='text-muted-foreground px-3 pb-2.5 text-xs'>
          Simulated replies.
        </p>
      </section>
    </div>
  );
}

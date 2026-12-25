'use client';

import { useState } from 'react';

import {
  ArrowLeftIcon,
  CalendarIcon,
  PackageIcon,
  UsersIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { Bubble, Thinking } from './_parts/bubble';
import { ENTER, PanelCard, WELL, useDelay } from './_parts/panel';

const REPLY_MS = 900;

const CHIP =
  'bg-foreground/5 hover:bg-foreground/10 focus-visible:ring-ring/40 cursor-pointer rounded-md px-3 py-2 text-start text-[13px] transition-[background-color,scale] duration-150 outline-none focus-visible:ring-2 active:scale-[0.98] motion-reduce:active:scale-100';

type PageName = 'orders' | 'calendar' | 'contacts';

const PAGE_SEGMENTS: Segment<PageName>[] = [
  { value: 'orders', label: 'Orders' },
  { value: 'calendar', label: 'Calendar' },
  { value: 'contacts', label: 'Contacts' },
];

type Page = {
  icon: React.ReactNode;
  line: string;
  rows: string[];
  suggestions: { ask: string; reply: string }[];
};

const PAGES: Record<PageName, Page> = {
  orders: {
    icon: <PackageIcon />,
    line: 'Three orders wait to be packed.',
    rows: [
      'Order 2041, two mugs',
      'Order 2042, one lamp',
      'Order 2043, six plates',
    ],
    suggestions: [
      {
        ask: 'Which order leaves first?',
        reply:
          'Order 2042. Its parcel is collected at 14:00, the two others at 17:00.',
      },
      {
        ask: 'Print the three labels',
        reply:
          'The three labels are ready as one file. Check the address of order 2043, it has no house number.',
      },
      {
        ask: 'Is anything out of stock?',
        reply: 'Nothing in these orders. Plates drop to four after order 2043.',
      },
      {
        ask: 'Write a note for a late parcel',
        reply:
          'Your parcel left a day late. It arrives on Thursday, and the shipping is on us.',
      },
    ],
  },
  calendar: {
    icon: <CalendarIcon />,
    line: 'Your Thursday has two free hours.',
    rows: [
      '09:30 Team review',
      '11:00 Call with Halden Prints',
      '15:00 Workshop visit',
    ],
    suggestions: [
      {
        ask: 'Find an hour for deep work',
        reply: '12:30 to 13:30 is free and nobody else has asked for it.',
      },
      {
        ask: 'Prepare the 11:00 call',
        reply:
          'Last time you agreed on a sample by Friday. It was sent on Wednesday and not yet confirmed.',
      },
      {
        ask: 'Move the visit to Friday',
        reply:
          'Friday at 15:00 is free for the three of you. I can send the change when you confirm.',
      },
      {
        ask: 'What did I miss yesterday?',
        reply:
          'One meeting: the budget review. It was moved to next week before it started.',
      },
    ],
  },
  contacts: {
    icon: <UsersIcon />,
    line: 'Two people wait for an answer.',
    rows: [
      'Mara Lind, Halden Prints',
      'Jonas Berg, Oak and Pine',
      'Ida Holm, Studio Fjord',
    ],
    suggestions: [
      {
        ask: 'Who waits the longest?',
        reply: 'Jonas Berg wrote four days ago about the new price list.',
      },
      {
        ask: 'Sum up my talks with Mara',
        reply:
          'Three calls this month: the paper sample, the delivery date, and a small discount she asked for.',
      },
      {
        ask: 'Find contacts seen twice',
        reply:
          'Ida Holm appears twice, with an old and a new address. The newer one was used last week.',
      },
      {
        ask: 'Suggest someone to call today',
        reply:
          'Ida Holm. Her yearly order usually comes in the first week of the month.',
      },
    ],
  },
};

type Phase = 'idle' | 'thinking' | 'answered';

export default function Assistant02() {
  const [pageName, setPageName] = useState<PageName>('orders');
  const [asked, setAsked] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const page = PAGES[pageName];
  const asks = page.suggestions[asked];
  const isIdle = phase === 'idle';
  const isThinking = phase === 'thinking';
  const isAnswered = phase === 'answered';
  const offered = page.suggestions.filter(
    (suggestion) => isIdle || suggestion !== asks
  );

  useDelay(isThinking, REPLY_MS, () => setPhase('answered'));

  function changePage(next: PageName) {
    setPageName(next);
    setAsked(0);
    setPhase('idle');
  }

  function ask(index: number) {
    setAsked(index);
    setPhase('thinking');
  }

  return (
    <PanelCard
      className='max-w-md'
      title='What can I ask?'
      hint='The suggestions follow the page you are on.'
      note='Simulated answers about a fictional shop.'
    >
      <Segments
        value={pageName}
        segments={PAGE_SEGMENTS}
        label='Page'
        onValueChange={changePage}
      />
      <div
        key={pageName}
        className={cn(WELL, ENTER, 'flex flex-col gap-2 p-3')}
      >
        <p className='flex items-center gap-2 text-[13px] font-medium [&_svg]:size-4'>
          {page.icon}
          {page.line}
        </p>
        <ul className='text-muted-foreground flex flex-col gap-1 text-xs'>
          {page.rows.map((row) => (
            <li key={row} className='truncate'>
              {row}
            </li>
          ))}
        </ul>
      </div>
      <div aria-live='polite' className='flex flex-col gap-3 empty:hidden'>
        {!isIdle && (
          <Bubble key={`ask-${asks.ask}`} isMine>
            {asks.ask}
          </Bubble>
        )}
        {isThinking && <Thinking label='Reading the page' />}
        {isAnswered && <Bubble key={`reply-${asks.ask}`}>{asks.reply}</Bubble>}
      </div>
      {!isThinking && (
        <div className='flex flex-col gap-2'>
          <div className='flex min-h-7 items-center justify-between gap-2'>
            <span className='text-muted-foreground text-xs'>
              {isAnswered && 'Ask next'}
              {isIdle && 'Ask about this page'}
            </span>
            {isAnswered && (
              <Button
                size='sm'
                variant='ghost'
                onClick={() => setPhase('idle')}
              >
                <ArrowLeftIcon />
                Start over
              </Button>
            )}
          </div>
          <div className='flex flex-wrap gap-1.5'>
            {offered.map((suggestion) => (
              <button
                key={suggestion.ask}
                type='button'
                className={cn(CHIP, ENTER)}
                onClick={() => ask(page.suggestions.indexOf(suggestion))}
              >
                {suggestion.ask}
              </button>
            ))}
          </div>
        </div>
      )}
    </PanelCard>
  );
}

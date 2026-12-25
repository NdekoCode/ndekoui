'use client';

import { useEffect, useId, useState } from 'react';

import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Input } from '@/registry/ndeko/ui/input';
import { revealIn, scrollToStart } from '@/registry/ndeko/ui/page-moves';

import { FIRST_READING, TOP_GAP, follow, sectionIdOf } from './_parts/reading';

const GROUPS = ['Start', 'Orders', 'Deliveries'];

const TOPICS = [
  {
    group: 0,
    name: 'Get a key',
    text: 'Each shop has one key. Create it from the settings, store it on your server, and never send it to a browser.',
    example: 'Authorization: Bearer shop_key',
  },
  {
    group: 0,
    name: 'Limits',
    text: 'A key can make sixty calls a minute. Past that, the answer tells you how many seconds to wait.',
    example: 'Retry-After: 12',
  },
  {
    group: 0,
    name: 'Errors',
    text: 'Every error has a short code for your program and a sentence for a person.',
    example: '{ "code": "sold_out" }',
  },
  {
    group: 1,
    name: 'Create an order',
    text: 'Send the lines and the day. The order stays a draft until you confirm it.',
    example: 'POST /orders',
  },
  {
    group: 1,
    name: 'Change an order',
    text: 'Lines can change until the order is in the oven. After that the answer is an error with the code too_late.',
    example: 'PATCH /orders/1042',
  },
  {
    group: 1,
    name: 'Cancel an order',
    text: 'Cancelling is free until six the evening before.',
    example: 'DELETE /orders/1042',
  },
  {
    group: 2,
    name: 'Track the van',
    text: 'The position updates every thirty seconds while the van is on the road.',
    example: 'GET /deliveries/88/position',
  },
  {
    group: 2,
    name: 'Proof of delivery',
    text: 'A signature or a photo, kept for ninety days.',
    example: 'GET /deliveries/88/proof',
  },
  {
    group: 2,
    name: 'Missed deliveries',
    text: 'The van comes back once, on the same day. You receive a message with the new hour.',
    example: 'delivery.missed',
  },
];

const FRAME =
  'bg-card hairline-ring ring-border grid h-[32rem] w-full min-w-0 max-w-5xl grid-rows-[auto_1fr] overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)] md:grid-cols-[14rem_1fr] md:grid-rows-1';

const LINK =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/40 aria-[current=location]:bg-foreground/[0.06] aria-[current=location]:text-foreground flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px]';

function currentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'location';
  }
  return undefined;
}

function groupsMatching(query: string) {
  const wanted = query.trim().toLowerCase();
  const topics = TOPICS.map((topic, index) => ({ ...topic, index }));
  const matching = topics.filter((topic) =>
    topic.name.toLowerCase().includes(wanted)
  );
  const groups = GROUPS.map((name, group) => ({
    name,
    topics: matching.filter((topic) => topic.group === group),
  }));
  return groups.filter((group) => group.topics.length > 0);
}

export default function Scrollspy04() {
  const base = useId();
  const [reading, setReading] = useState(FIRST_READING);
  const [query, setQuery] = useState('');
  const groups = groupsMatching(query);
  const listId = `${base}-links`;
  const currentLinkId = `${base}-link-${reading.index}`;

  useEffect(() => {
    revealIn(listId, currentLinkId, 24);
  }, [listId, currentLinkId]);

  function goTo(index: number) {
    scrollToStart(base, sectionIdOf(base, index), TOP_GAP);
  }

  return (
    <div className={FRAME}>
      <div className='hairline-b border-border p-3 md:hidden'>
        <label className='flex items-center gap-2 text-xs font-medium'>
          Section
          <select
            className='bg-background hairline-ring ring-border focus-visible:ring-ring/50 h-9 min-w-0 flex-1 rounded-md px-2 text-base outline-none focus-visible:ring-[3px]'
            value={reading.index}
            onChange={(event) => goTo(Number(event.target.value))}
          >
            {TOPICS.map((topic, index) => (
              <option key={topic.name} value={index}>
                {topic.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <aside className='hairline-r border-border hidden min-h-0 flex-col md:flex'>
        <div className='p-3 pb-1'>
          <Input
            placeholder='Filter'
            aria-label='Filter the sections'
            value={query}
            onValueChange={setQuery}
          />
        </div>
        <nav
          id={listId}
          aria-label='Sections'
          className='flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-3'
        >
          {groups.map((group) => (
            <div key={group.name} className='flex flex-col'>
              <p className='px-2 pb-1 text-xs font-medium'>{group.name}</p>
              {group.topics.map((topic) => (
                <button
                  key={topic.name}
                  type='button'
                  id={`${base}-link-${topic.index}`}
                  aria-current={currentOf(topic.index === reading.index)}
                  className={LINK}
                  onClick={() => goTo(topic.index)}
                >
                  {topic.name}
                </button>
              ))}
            </div>
          ))}
          {groups.length === 0 && (
            <p role='status' className='text-muted-foreground px-2 text-xs'>
              No section has that name
            </p>
          )}
        </nav>
      </aside>
      <div
        id={base}
        tabIndex={0}
        role='region'
        aria-label='Documentation'
        className='focus-visible:inset-ring-ring/40 min-h-0 overflow-y-auto overscroll-contain px-5 py-6 outline-none focus-visible:inset-ring-2 md:px-8'
        onScroll={(event) => follow(event.currentTarget, setReading)}
      >
        <div className='flex flex-col gap-8 pb-24'>
          {TOPICS.map((topic, index) => (
            <section
              key={topic.name}
              id={sectionIdOf(base, index)}
              className='flex flex-col gap-2'
            >
              <p data-section='' className='text-muted-foreground text-xs'>
                {GROUPS[topic.group]}
              </p>
              <h3 className='text-lg font-semibold'>{topic.name}</h3>
              <p className='text-muted-foreground max-w-prose text-sm leading-relaxed text-pretty'>
                {topic.text}
              </p>
              <div className='bg-foreground/[0.04] flex min-h-10 items-center gap-2 rounded-lg pr-1 pl-3'>
                <code className='min-w-0 flex-1 truncate font-mono text-xs'>
                  {topic.example}
                </code>
                <CopyButton text={topic.example} label='Copy the example' />
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

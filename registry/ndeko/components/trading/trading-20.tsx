'use client';

import { useEffect, useState } from 'react';

import {
  ArrowUpIcon,
  BookmarkIcon,
  InboxIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { TrendText } from '@/registry/ndeko/ui/sparkline';

import { ILLUSTRATIVE, Panel } from './_parts/panel';

const ARRIVAL_MS = 6000;

const STORY =
  'group/story flex gap-2 px-2 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:-translate-y-1 starting:opacity-0 motion-reduce:translate-y-0';

const STORY_BUTTON =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.03] flex min-w-0 flex-1 cursor-pointer flex-col gap-1 rounded-md px-2 py-2.5 text-start outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const HEADLINE =
  'text-[13px] leading-5 text-pretty transition-colors duration-150';

const EMPTY =
  'flex h-48 flex-col items-center justify-center gap-3 px-6 text-center transition-opacity duration-200 starting:opacity-0';

type Story = {
  id: number;
  symbol: string;
  headline: string;
  summary: string;
  source: string;
  age: string;
  since: number;
};

const LATE_STORY: Story = {
  id: 6,
  symbol: 'HLDN',
  headline: 'Halden Works raises its full year outlook after a strong autumn',
  summary:
    'Orders for the first three weeks of December already match the whole of last December.',
  source: 'Marlow Wire',
  age: 'Just now',
  since: 0.12,
};

const STORIES: readonly Story[] = [
  {
    id: 5,
    symbol: 'KAIO',
    headline: 'Kaio Robotics wins a ten year contract with three ports',
    summary:
      'The first forty cranes start in March. The company keeps its margin forecast.',
    source: 'Marlow Wire',
    age: '18 min ago',
    since: 3.84,
  },
  {
    id: 4,
    symbol: 'NVRA',
    headline: 'Novera Grid delays its second wind farm by six months',
    summary:
      'A supplier missed two deliveries of cable. The budget does not change.',
    source: 'The Ledgerman',
    age: '42 min ago',
    since: -2.31,
  },
  {
    id: 3,
    symbol: 'HLDN',
    headline: 'Halden Works names a new head of its rail division',
    summary: 'Odile Marchetti ran the northern plants for seven years.',
    source: 'The Ledgerman',
    age: '2 h ago',
    since: 0.44,
  },
  {
    id: 2,
    symbol: 'KAIO',
    headline: 'Two analysts lift their price target for Kaio Robotics',
    summary: 'Both point to service income, which now makes a third of sales.',
    source: 'Quayside Research',
    age: '3 h ago',
    since: 1.27,
  },
  {
    id: 1,
    symbol: 'NVRA',
    headline: 'Regulator opens a review of grid fees',
    summary: 'The answer is due in spring. Four operators are concerned.',
    source: 'Marlow Wire',
    age: '5 h ago',
    since: -0.9,
  },
];

type Filter = 'all' | 'HLDN' | 'KAIO' | 'NVRA' | 'saved';

const FILTER_SEGMENTS: readonly Segment<Filter>[] = [
  { value: 'all', label: 'All' },
  { value: 'HLDN', label: 'HLDN' },
  { value: 'KAIO', label: 'KAIO' },
  { value: 'NVRA', label: 'NVRA' },
  { value: 'saved', label: 'Saved' },
];

const FIRST_READ: readonly number[] = [1, 2];

const FIRST_SAVED: readonly number[] = [3];

function isShown(story: Story, saved: readonly number[], filter: Filter) {
  if (filter === 'all') {
    return true;
  }
  if (filter === 'saved') {
    return saved.includes(story.id);
  }
  return story.symbol === filter;
}

function toggled(known: readonly number[], id: number) {
  if (known.includes(id)) {
    return known.filter((other) => other !== id);
  }
  return [...known, id];
}

function headlineClassOf(isRead: boolean) {
  if (isRead) {
    return cn(HEADLINE, 'text-muted-foreground');
  }
  return cn(HEADLINE, 'font-medium');
}

function bookmarkClassOf(isSaved: boolean) {
  if (isSaved) {
    return 'text-primary size-3.5 fill-current';
  }
  return 'text-muted-foreground size-3.5';
}

function saveLabelOf(isSaved: boolean, headline: string) {
  if (isSaved) {
    return `Remove from saved: ${headline}`;
  }
  return `Save for later: ${headline}`;
}

function unreadWordsOf(count: number) {
  if (count === 0) {
    return 'All read';
  }
  return `${count} unread`;
}

type StoryRowProps = {
  story: Story;
  isOpen: boolean;
  isRead: boolean;
  isSaved: boolean;
  onOpen: () => void;
  onSave: () => void;
};

function StoryRow({
  story,
  isOpen,
  isRead,
  isSaved,
  onOpen,
  onSave,
}: StoryRowProps) {
  return (
    <li className={STORY}>
      <button
        type='button'
        aria-expanded={isOpen}
        className={STORY_BUTTON}
        onClick={onOpen}
      >
        <span className='text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs'>
          <Badge variant='outline'>{story.symbol}</Badge>
          <span>{story.source}</span>
          <span>{story.age}</span>
        </span>
        <span className={headlineClassOf(isRead)}>
          {!isRead && <span className='sr-only'>{'Unread. '}</span>}
          {story.headline}
        </span>
        <AnimatedSize as='span'>
          {isOpen && (
            <span className='text-muted-foreground block pb-1 text-[13px] text-pretty'>
              {story.summary}
            </span>
          )}
        </AnimatedSize>
        <span className='text-muted-foreground flex items-center gap-1.5 text-xs'>
          <TrendText value={story.since} className='text-xs' />
          since this story
        </span>
      </button>
      <Button
        variant='ghost'
        size='icon-sm'
        className='mt-2 shrink-0'
        aria-pressed={isSaved}
        aria-label={saveLabelOf(isSaved, story.headline)}
        onClick={onSave}
      >
        <BookmarkIcon className={bookmarkClassOf(isSaved)} />
      </Button>
    </li>
  );
}

export default function Trading20() {
  const [stories, setStories] = useState(STORIES);
  const [hasLateStory, setHasLateStory] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [read, setRead] = useState(FIRST_READ);
  const [saved, setSaved] = useState(FIRST_SAVED);
  const [open, setOpen] = useState<number | null>(null);
  const shown = stories.filter((story) => isShown(story, saved, filter));
  const unread = stories.filter((story) => !read.includes(story.id));

  useEffect(() => {
    const timer = setTimeout(() => setHasLateStory(true), ARRIVAL_MS);
    return () => clearTimeout(timer);
  }, []);

  const openStory = (id: number) => {
    if (id === open) {
      setOpen(null);
      return;
    }
    setOpen(id);
    if (!read.includes(id)) {
      setRead([...read, id]);
    }
  };

  const showLateStory = () => {
    setHasLateStory(false);
    setFilter('all');
    setStories([LATE_STORY, ...stories]);
  };

  return (
    <Panel
      title='News on your symbols'
      note={ILLUSTRATIVE}
      className='max-w-md'
      actions={
        <span className='text-muted-foreground text-xs tabular-nums'>
          {unreadWordsOf(unread.length)}
        </span>
      }
    >
      <div className='px-4 pb-2'>
        <Segments
          value={filter}
          segments={FILTER_SEGMENTS}
          label='Stories shown'
          className='w-full'
          onValueChange={setFilter}
        />
      </div>
      <div role='status'>
        <AnimatedSize>
          {hasLateStory && (
            <div className='flex justify-center px-4 py-1'>
              <Button variant='outline' size='sm' onClick={showLateStory}>
                <ArrowUpIcon className='size-3.5' />
                Show 1 new story
              </Button>
            </div>
          )}
        </AnimatedSize>
      </div>
      {shown.length === 0 ? (
        <div className={EMPTY}>
          <span className='keycap-3d text-muted-foreground flex size-9 items-center justify-center rounded-lg'>
            <InboxIcon className='size-4' />
          </span>
          <p className='text-[13px] font-medium'>Nothing saved yet</p>
          <Button variant='outline' size='sm' onClick={() => setFilter('all')}>
            Back to all stories
          </Button>
        </div>
      ) : (
        <ul className='flex flex-col pb-2'>
          {shown.map((story) => (
            <StoryRow
              key={story.id}
              story={story}
              isOpen={open === story.id}
              isRead={read.includes(story.id)}
              isSaved={saved.includes(story.id)}
              onOpen={() => openStory(story.id)}
              onSave={() => setSaved(toggled(saved, story.id))}
            />
          ))}
        </ul>
      )}
    </Panel>
  );
}

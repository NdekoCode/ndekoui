'use client';

import { useId, useState } from 'react';

import { UndoIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Kbd } from '@/registry/ndeko/ui/kbd';
import { revealIn } from '@/registry/ndeko/ui/page-moves';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { HINT, Meter, PICK, PanelCard } from './_parts/panel';

const ROW = 'flex w-full items-center gap-3 px-3 py-2.5';

const LIST =
  'focus-visible:ring-ring/25 flex max-h-80 flex-col gap-0.5 overflow-y-auto rounded-lg p-0.5 outline-none focus-visible:ring-[3px]';

const TAGS = [
  { label: 'Question', variant: 'info' },
  { label: 'Problem', variant: 'destructive' },
  { label: 'Praise', variant: 'success' },
] as const;

type Tag = (typeof TAGS)[number];

const [QUESTION, PROBLEM] = TAGS;

const EXAMPLES = [
  {
    text: 'Can I change the address after the order is paid?',
    source: 'Email',
  },
  { text: 'The lamp arrived with a broken switch.', source: 'Chat' },
  { text: 'The new checkout took me ten seconds, lovely.', source: 'Survey' },
  { text: 'Do you deliver to Faroe on Saturdays?', source: 'Chat' },
  { text: 'I was charged twice for order 4418.', source: 'Email' },
  { text: 'The person on the phone was patient and kind.', source: 'Survey' },
  { text: 'My voucher disappears when I go back one step.', source: 'Chat' },
  { text: 'Is the oak table available in a darker finish?', source: 'Email' },
];

type Tags = (Tag | null)[];

const START_TAGS: Tags = [
  QUESTION,
  PROBLEM,
  null,
  null,
  null,
  null,
  null,
  null,
];

type View = 'all' | 'open' | 'done';

const VIEWS: Segment<View>[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'To label' },
  { value: 'done', label: 'Labelled' },
];

const EMPTY_LINES: Record<View, string> = {
  all: 'No labelled row yet.',
  open: 'Every row has a label. The set is ready to use.',
  done: 'No labelled row yet.',
};

function isListed(tag: Tag | null, view: View) {
  if (view === 'open') {
    return tag === null;
  }
  if (view === 'done') {
    return tag !== null;
  }
  return true;
}

function nextOpenOf(tags: Tags, from: number) {
  for (let step = 1; step <= tags.length; step += 1) {
    const index = (from + step) % tags.length;
    if (tags[index] === null) {
      return index;
    }
  }
  return from;
}

function movedTo(rows: number[], active: number, key: string) {
  const position = Math.max(rows.indexOf(active), 0);
  if (key === 'ArrowDown') {
    const next = Math.min(position + 1, rows.length - 1);
    return rows.at(next);
  }
  if (key === 'ArrowUp') {
    const next = Math.max(position - 1, 0);
    return rows.at(next);
  }
  return undefined;
}

export default function AiStudio04() {
  const [tags, setTags] = useState(START_TAGS);
  const [past, setPast] = useState<Tags[]>([]);
  const [view, setView] = useState<View>('all');
  const [active, setActive] = useState(2);
  const id = useId();
  const indexes = EXAMPLES.map((_, index) => index);
  const rows = indexes.filter((index) => isListed(tags[index], view));
  const done = tags.filter((tag) => tag !== null).length;
  const total = EXAMPLES.length;
  const share = done / total;

  function goTo(index: number) {
    setActive(index);
    revealIn(id, `${id}-${index}`, 2);
  }

  function put(tag: Tag) {
    if (!isListed(tags[active], view)) {
      return;
    }
    const next = tags.with(active, tag);
    setPast([...past, tags]);
    setTags(next);
    goTo(nextOpenOf(next, active));
  }

  function press(event: React.KeyboardEvent) {
    const tagIndex = ['1', '2', '3'].indexOf(event.key);
    if (tagIndex >= 0) {
      put(TAGS[tagIndex]);
      return;
    }
    const next = movedTo(rows, active, event.key);
    if (next === undefined) {
      return;
    }
    event.preventDefault();
    goTo(next);
  }

  function undo() {
    const last = past.at(-1);
    if (last) {
      setTags(last);
      setPast(past.slice(0, -1));
    }
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='Label the examples'
      hint='Fictional customer messages. Pick a row, then press 1, 2 or 3.'
      action={
        <Button variant='ghost' disabled={past.length === 0} onClick={undo}>
          <UndoIcon />
          Undo
        </Button>
      }
    >
      <div className='flex flex-col gap-2'>
        <span aria-live='polite' className='text-[13px] tabular-nums'>
          {done} of {total} labelled
        </span>
        <Meter value={share * 100} label='Labelled rows' />
      </div>
      <Segments
        value={view}
        segments={VIEWS}
        label='Rows shown'
        onValueChange={setView}
      />
      <div
        id={id}
        tabIndex={0}
        role='group'
        aria-label='Examples'
        className={LIST}
        onKeyDown={press}
      >
        {rows.map((index) => {
          const isActive = index === active;
          const tag = tags[index];
          return (
            <button
              key={index}
              id={`${id}-${index}`}
              type='button'
              tabIndex={-1}
              aria-pressed={isActive}
              className={cn(
                PICK,
                ROW,
                isActive && 'bg-primary/[0.08]',
                !isActive && 'hover:bg-foreground/[0.03]'
              )}
              onClick={() => setActive(index)}
            >
              <span className='min-w-0 flex-1 text-[13px]'>
                {EXAMPLES[index].text}
                <span className='text-muted-foreground block text-xs'>
                  {EXAMPLES[index].source}
                </span>
              </span>
              {tag && (
                <Badge
                  variant={tag.variant}
                  className='transition-[opacity,scale] duration-150 starting:scale-90 starting:opacity-0'
                >
                  {tag.label}
                </Badge>
              )}
              {!tag && <Badge variant='outline'>No label</Badge>}
            </button>
          );
        })}
        {rows.length === 0 && (
          <p className='text-muted-foreground px-3 py-10 text-center text-[13px]'>
            {EMPTY_LINES[view]}
          </p>
        )}
      </div>
      <div className='flex flex-wrap items-center gap-2'>
        {TAGS.map((tag, index) => (
          <Button
            key={tag.label}
            size='sm'
            variant='outline'
            onClick={() => put(tag)}
          >
            {tag.label}
            <Kbd>{index + 1}</Kbd>
          </Button>
        ))}
        <span className={HINT}>The next open row is picked for you.</span>
      </div>
    </PanelCard>
  );
}

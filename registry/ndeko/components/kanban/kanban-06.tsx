'use client';

import { useState } from 'react';

import { PlusIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { KanbanBoard, KanbanZone, LANE, LANES } from './_parts/board';
import { LaneHead } from './_parts/lane-head';
import { cardsIn, sentTo, withoutCard, type Zone } from './_parts/moves';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-4xl flex-col gap-3 rounded-2xl p-3';

const ADD_ROW =
  'text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus-visible:ring-ring/25 flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-[13px] transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const LONGEST = 80;

const STAGES = [
  { id: 'idea', title: 'Ideas', color: 'var(--series-3)' },
  { id: 'writing', title: 'Writing', color: 'var(--series-1)' },
  { id: 'issue', title: 'In the May issue', color: 'var(--series-2)' },
];

const FIRST_STORIES = [
  { id: 'story-1', title: 'Who repaints the lighthouse each spring' },
  { id: 'story-2', title: 'A day with the ferry captain' },
  { id: 'story-3', title: 'Recipe: nettle soup' },
  { id: 'story-4', title: 'The harbour in 1954, in letters' },
  { id: 'story-5', title: "Readers' photos of the storm" },
];

const FIRST_ZONES: Zone[] = [
  { id: 'idea', cards: ['story-1', 'story-5'] },
  { id: 'writing', cards: ['story-2'] },
  { id: 'issue', cards: ['story-3', 'story-4'] },
];

type Removal = {
  title: string;
  before: Zone[];
};

function stageLabelOf(id: string) {
  return STAGES.find((stage) => stage.id === id)?.title ?? '';
}

type StoryFormProps = {
  stage: string;
  onAdd: (title: string) => void;
  onClose: () => void;
};

function StoryForm({ stage, onAdd, onClose }: StoryFormProps) {
  const [text, setText] = useState('');
  const title = text.trim();

  function send(event: React.FormEvent) {
    event.preventDefault();
    if (title === '') {
      return;
    }
    onAdd(title);
    setText('');
  }

  function pressKey(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  }

  return (
    <form
      onSubmit={send}
      className='flex flex-col gap-2 transition-[opacity,translate] duration-150 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0'
    >
      <Input
        autoFocus
        value={text}
        placeholder='Title of the story'
        aria-label={`New story in ${stage}`}
        onValueChange={setText}
        onKeyDown={pressKey}
      />
      <div className='flex justify-end gap-1'>
        <Button type='button' variant='ghost' size='sm' onClick={onClose}>
          Close
        </Button>
        <Button type='submit' size='sm' disabled={title === ''}>
          Add story
        </Button>
      </div>
    </form>
  );
}

export default function Kanban06() {
  const [zones, setZones] = useState(FIRST_ZONES);
  const [stories, setStories] = useState(FIRST_STORIES);
  const [writingIn, setWritingIn] = useState<string | null>(null);
  const [removal, setRemoval] = useState<Removal | null>(null);

  function titleOf(id: string) {
    return stories.find((story) => story.id === id)?.title ?? '';
  }

  function add(stage: string, title: string) {
    const number = stories.length + 1;
    const id = `story-${number}`;
    setStories([...stories, { id, title: title.slice(0, LONGEST) }]);
    setZones(sentTo(zones, id, stage));
    setRemoval(null);
  }

  function remove(id: string) {
    setRemoval({ title: titleOf(id), before: zones });
    setZones(withoutCard(zones, id));
  }

  function undo() {
    if (!removal) {
      return;
    }
    setZones(removal.before);
    setRemoval(null);
  }

  function face(id: string) {
    return (
      <p className='pe-6 font-medium text-pretty break-words transition-opacity duration-200 starting:opacity-0'>
        {titleOf(id)}
      </p>
    );
  }

  function tools(id: string) {
    return (
      <Button
        variant='ghost'
        size='icon-sm'
        className='text-muted-foreground absolute end-1 top-1'
        aria-label={`Remove ${titleOf(id)}`}
        onClick={() => remove(id)}
      >
        <XIcon />
      </Button>
    );
  }

  return (
    <section aria-label='Newsletter board' className={FRAME}>
      <h3 className='px-1 text-sm font-medium'>Harbour newsletter</h3>
      <KanbanBoard
        zones={zones}
        onZonesChange={setZones}
        labelOf={titleOf}
        zoneLabelOf={stageLabelOf}
        face={face}
        tools={tools}
        onDrop={() => setRemoval(null)}
      >
        <div className={LANES}>
          {STAGES.map(({ id, title, color }) => (
            <KanbanZone
              key={id}
              id={id}
              empty='No story yet'
              className={LANE}
              header={
                <LaneHead
                  title={title}
                  color={color}
                  count={cardsIn(zones, id).length}
                />
              }
            >
              {writingIn === id && (
                <StoryForm
                  stage={title}
                  onAdd={(text) => add(id, text)}
                  onClose={() => setWritingIn(null)}
                />
              )}
              {writingIn !== id && (
                <button
                  type='button'
                  aria-label={`Add a story to ${title}`}
                  className={ADD_ROW}
                  onClick={() => setWritingIn(id)}
                >
                  <PlusIcon className='size-4' />
                  Add a story
                </button>
              )}
            </KanbanZone>
          ))}
        </div>
      </KanbanBoard>
      <div
        aria-live='polite'
        className='flex h-8 items-center justify-between gap-3 px-1'
      >
        {removal && (
          <>
            <p className='text-muted-foreground min-w-0 truncate text-xs'>
              {`Removed: ${removal.title}`}
            </p>
            <Button variant='ghost' size='sm' onClick={undo}>
              Put it back
            </Button>
          </>
        )}
      </div>
    </section>
  );
}

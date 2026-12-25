'use client';

import { useState } from 'react';

import { CheckIcon, CircleDashedIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Chip } from '@/registry/ndeko/ui/chip';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';
import { TagsInput } from '@/registry/ndeko/ui/tags-input';

const CARD =
  'bg-background hairline-ring ring-border grid w-full min-w-0 max-w-3xl gap-1 rounded-2xl p-1 md:grid-cols-[1fr_16rem]';

const FORM =
  'bg-card hairline-ring ring-border flex min-w-0 flex-col gap-4 rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const FEWEST_TOPICS = 2;

const MOST_TOPICS = 5;

const TOPICS = [
  'Rivers',
  'Walking',
  'Maps',
  'Birdwatching',
  'Slow travel',
  'Trains',
  'Winter',
  'Camping',
];

const COLOURS = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
  'var(--series-4)',
  'var(--series-5)',
];

function bylineOf(writers: string[]) {
  const last = writers.at(-1);
  if (last === undefined) {
    return 'Nobody signed it yet';
  }
  if (writers.length === 1) {
    return `By ${last}`;
  }
  const others = writers.slice(0, -1).join(', ');
  return `By ${others} and ${last}`;
}

type CheckRowProps = {
  name: string;
  isDone: boolean;
};

function CheckRow({ name, isDone }: CheckRowProps) {
  return (
    <li className='text-muted-foreground flex items-center gap-1.5 text-xs'>
      {isDone ? (
        <>
          <CheckIcon className='text-success-foreground size-3.5' />
          <span className='sr-only'>Done:</span>
        </>
      ) : (
        <>
          <CircleDashedIcon className='size-3.5' />
          <span className='sr-only'>To do:</span>
        </>
      )}
      {name}
    </li>
  );
}

export default function TagsInput04() {
  const [title, setTitle] = useState('Following the Vell on foot');
  const [topics, setTopics] = useState(['Rivers']);
  const [writers, setWriters] = useState(['Ilse Marrow']);
  const [isOnline, setIsOnline] = useState(false);
  const typedTitle = title.trim();
  const checks = [
    { name: 'A title', isDone: typedTitle !== '' },
    { name: 'At least 2 topics', isDone: topics.length >= FEWEST_TOPICS },
    { name: 'Somebody signed it', isDone: writers.length > 0 },
  ];
  const isReady = checks.every((check) => check.isDone);

  return (
    <section aria-label='Story details' className={CARD}>
      <div className={FORM}>
        <Field>
          <FieldLabel>Title</FieldLabel>
          <Input disabled={isOnline} value={title} onValueChange={setTitle} />
        </Field>
        <TagsInput
          label='Topics'
          placeholder='Add a topic'
          max={MOST_TOPICS}
          suggestions={TOPICS}
          disabled={isOnline}
          value={topics}
          onValueChange={setTopics}
        />
        <TagsInput
          label='Writers'
          placeholder='Add a writer, then a comma'
          disabled={isOnline}
          value={writers}
          onValueChange={setWriters}
        />
        <ul className='flex flex-wrap gap-x-4 gap-y-1'>
          {checks.map((check) => (
            <CheckRow key={check.name} {...check} />
          ))}
        </ul>
        {isOnline ? (
          <Button variant='outline' onClick={() => setIsOnline(false)}>
            Take it offline
          </Button>
        ) : (
          <Button disabled={!isReady} onClick={() => setIsOnline(true)}>
            Publish the story
          </Button>
        )}
      </div>
      <article
        aria-label='Preview'
        className='flex min-w-0 flex-col gap-2.5 p-4'
      >
        <MeshTile
          seed='river walk'
          className='aspect-video h-auto w-full rounded-lg'
        />
        <h3 className='text-sm font-medium text-balance break-words'>
          {typedTitle || 'Untitled story'}
        </h3>
        <p className='text-muted-foreground text-xs'>{bylineOf(writers)}</p>
        <div className='flex flex-wrap gap-1'>
          {topics.map((topic, index) => (
            <span
              key={topic}
              className='transition-[scale,opacity] duration-150 starting:scale-90 starting:opacity-0'
            >
              <Chip color={COLOURS[index % COLOURS.length]}>{topic}</Chip>
            </span>
          ))}
        </div>
        <p aria-live='polite' className='text-success-foreground text-xs'>
          {isOnline && 'Online now'}
        </p>
      </article>
    </section>
  );
}

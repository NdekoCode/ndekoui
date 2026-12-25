'use client';

import { useState } from 'react';

import { SearchIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { foundFor, type Source } from './data';
import { ENTER, HINT, PanelCard, WELL } from './panel';

const TRIES = [
  'How long can I keep a bike?',
  'Are you open on Sunday?',
  'What does a day cost?',
];

function statusOf(count: number) {
  if (count === 0) {
    return 'Nothing found. The assistant would say that it does not know.';
  }
  return `${countOf(count, 'passage')}, closest first`;
}

type SearchTestProps = {
  sources: Source[];
};

export function SearchTest({ sources }: SearchTestProps) {
  const [draft, setDraft] = useState(TRIES[0]);
  const [question, setQuestion] = useState(TRIES[0]);
  const found = foundFor(question, sources);

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuestion(draft);
  }

  function trySample(sample: string) {
    setDraft(sample);
    setQuestion(sample);
  }

  return (
    <PanelCard
      title='Try a question'
      hint='Only the sources that are switched on are searched.'
      note='Simulated search on shared words.'
    >
      <form className='flex gap-1.5' onSubmit={search}>
        <Input
          value={draft}
          aria-label='Question'
          placeholder='Ask as a customer would'
          onValueChange={(next) => setDraft(next)}
        />
        <Button type='submit' size='icon' aria-label='Search the sources'>
          <SearchIcon />
        </Button>
      </form>
      <div className='flex flex-wrap gap-1.5'>
        {TRIES.map((sample) => (
          <Button
            key={sample}
            size='sm'
            variant='outline'
            onClick={() => trySample(sample)}
          >
            {sample}
          </Button>
        ))}
      </div>
      <p role='status' className={HINT}>
        {statusOf(found.length)}
      </p>
      <ol className='flex flex-col gap-1.5'>
        {found.map((finding) => (
          <li
            key={finding.key}
            className={cn(WELL, ENTER, 'flex flex-col gap-1 p-3')}
          >
            <p className='text-[13px] text-pretty'>{finding.text}</p>
            <p className={cn(HINT, 'break-words')}>
              {`${finding.sourceName}, ${finding.place}`}
            </p>
          </li>
        ))}
      </ol>
    </PanelCard>
  );
}

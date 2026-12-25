'use client';

import { useState } from 'react';

import { FileTextIcon, SearchIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { Slider } from '@/registry/ndeko/ui/slider';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/registry/ndeko/ui/tabs';

import {
  ENTER,
  HINT,
  Meter,
  PanelCard,
  WELL,
  singleValueOf,
} from './_parts/panel';

const START_QUERY = 'How long can I keep a rented bike?';

const LETTERS_PER_TOKEN = 4;

const INSTRUCTION =
  'Answer from the passages below. Say so when they do not hold the answer.';

const HIT = 'flex flex-col gap-2 px-3 py-3 transition-colors duration-200';

type Chunk = {
  file: string;
  place: string;
  keywords: string[];
  text: string;
};

const CHUNKS: Chunk[] = [
  {
    file: 'rental-terms.pdf',
    place: 'Page 3',
    keywords: ['long', 'keep', 'rented', 'bike', 'days', 'rental', 'return'],
    text: 'A bike can be rented for up to 14 days. Longer rentals are agreed with the shop before the first day.',
  },
  {
    file: 'rental-terms.pdf',
    place: 'Page 4',
    keywords: ['late', 'return', 'bike', 'fee', 'keep', 'cost'],
    text: 'A bike returned late costs one more day for each day started, up to the price of a week.',
  },
  {
    file: 'help-centre.md',
    place: 'Extend a rental',
    keywords: ['extend', 'long', 'rental', 'keep', 'days'],
    text: 'Open your booking and choose Extend. You see the free days and the new price before you confirm.',
  },
  {
    file: 'help-centre.md',
    place: 'Deposit',
    keywords: ['deposit', 'pay', 'cost', 'card', 'bike'],
    text: 'We hold a deposit on your card and release it two working days after the bike is back.',
  },
  {
    file: 'repairs.md',
    place: 'Flat tyre',
    keywords: ['flat', 'tyre', 'repair', 'bike', 'broken'],
    text: 'Each bike carries a small repair kit under the saddle. Call the shop if the wheel does not turn.',
  },
  {
    file: 'team-handbook.pdf',
    place: 'Page 12',
    keywords: ['holiday', 'team', 'days'],
    text: 'Ask for holidays at least three weeks before the first day away.',
  },
];

type Verdict = 'Sent' | 'Too far' | 'Over the limit';

function askedWordsOf(query: string) {
  const words = query.toLowerCase().split(/[^\p{L}\p{N}]+/u);
  return words.filter((word) => word.length > 2);
}

function scoreOf(chunk: Chunk, words: string[]) {
  const matched = words.filter((word) => chunk.keywords.includes(word));
  const count = matched.length;
  if (count === 0) {
    return 0.08;
  }
  const share = count / (count + 1.6);
  return 0.2 + share;
}

function verdictOf(
  score: number,
  position: number,
  least: number,
  most: number
): Verdict {
  if (score < least) {
    return 'Too far';
  }
  if (position >= most) {
    return 'Over the limit';
  }
  return 'Sent';
}

function verdictVariantOf(verdict: Verdict) {
  if (verdict === 'Sent') {
    return 'success';
  }
  return 'secondary';
}

function hitsOf(query: string, least: number, most: number) {
  const words = askedWordsOf(query);
  const scored = CHUNKS.map((chunk) => ({
    chunk,
    score: scoreOf(chunk, words),
  }));
  const ranked = scored.toSorted((left, right) => right.score - left.score);
  return ranked.map((hit, position) => ({
    ...hit,
    verdict: verdictOf(hit.score, position, least, most),
  }));
}

function messageOf(query: string, chunks: Chunk[]) {
  const passages = chunks.map(
    (chunk, index) =>
      `[${index + 1}] ${chunk.file}, ${chunk.place}\n${chunk.text}`
  );
  const parts = [INSTRUCTION, ...passages, `Question: ${query}`];
  return parts.join('\n\n');
}

function summaryOf(sent: number, message: string) {
  const passages = countOf(sent, 'passage');
  const tokens = Math.ceil(message.length / LETTERS_PER_TOKEN);
  return `${passages} sent, about ${tokens} tokens`;
}

export default function AiStudio11() {
  const [draft, setDraft] = useState(START_QUERY);
  const [query, setQuery] = useState(START_QUERY);
  const [least, setLeast] = useState(0.5);
  const [most, setMost] = useState(3);
  const hits = hitsOf(query, least, most);
  const sent = hits.filter((hit) => hit.verdict === 'Sent');
  const sentChunks = sent.map((hit) => hit.chunk);
  const message = messageOf(query, sentChunks);

  function search(event: React.FormEvent) {
    event.preventDefault();
    const next = draft.trim();
    if (next !== '') {
      setQuery(next);
    }
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='Retrieval inspector'
      hint='See which passages a question finds, and what the model receives.'
      note='Scores are illustrative: they count shared words in a small fictional set.'
    >
      <form className='flex gap-2' onSubmit={search}>
        <Input
          value={draft}
          aria-label='Question'
          placeholder='Ask the documents'
          onValueChange={setDraft}
        />
        <Button type='submit'>
          <SearchIcon />
          Search
        </Button>
      </form>
      <div className='grid gap-5 sm:grid-cols-2'>
        <div className='flex flex-col gap-2.5'>
          <div className='flex justify-between text-[13px]'>
            <span>Lowest score</span>
            <span className='tabular-nums'>{least.toFixed(2)}</span>
          </div>
          <Slider
            value={least}
            min={0}
            max={0.9}
            step={0.05}
            thumbLabels={['Lowest score']}
            onValueChange={(next) => setLeast(singleValueOf(next))}
          />
        </div>
        <div className='flex flex-col gap-2.5'>
          <div className='flex justify-between text-[13px]'>
            <span>Passages at most</span>
            <span className='tabular-nums'>{most}</span>
          </div>
          <Slider
            value={most}
            min={1}
            max={6}
            step={1}
            thumbLabels={['Passages at most']}
            onValueChange={(next) => setMost(singleValueOf(next))}
          />
        </div>
      </div>
      <Tabs defaultValue='found' className='gap-3'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <TabsList>
            <TabsTab value='found'>Found</TabsTab>
            <TabsTab value='sent'>What was sent</TabsTab>
          </TabsList>
          <span aria-live='polite' className={HINT}>
            {summaryOf(sent.length, message)}
          </span>
        </div>
        <TabsPanel value='found'>
          <ol className='flex flex-col gap-1.5'>
            {hits.map(({ chunk, score, verdict }) => (
              <li
                key={`${chunk.file} ${chunk.place}`}
                className={cn(
                  WELL,
                  HIT,
                  verdict !== 'Sent' && 'text-muted-foreground'
                )}
              >
                <div className='flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs'>
                  <span className='flex min-w-0 items-center gap-1.5 [&_svg]:size-3.5'>
                    <FileTextIcon />
                    <span className='truncate font-medium'>{chunk.file}</span>
                    <span className='text-muted-foreground shrink-0'>
                      {chunk.place}
                    </span>
                  </span>
                  <span className='ms-auto flex items-center gap-2'>
                    <span className='tabular-nums'>{score.toFixed(2)}</span>
                    <Badge variant={verdictVariantOf(verdict)}>{verdict}</Badge>
                  </span>
                </div>
                <Meter value={score * 100} label='Score' />
                <p className='text-[13px] text-pretty'>{chunk.text}</p>
              </li>
            ))}
          </ol>
        </TabsPanel>
        <TabsPanel value='sent'>
          {sent.length === 0 && (
            <p className='text-muted-foreground py-6 text-center text-[13px]'>
              No passage is close enough. The model only gets the instruction
              and the question.
            </p>
          )}
          <pre
            className={cn(
              WELL,
              ENTER,
              'p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap'
            )}
          >
            {message}
          </pre>
        </TabsPanel>
      </Tabs>
    </PanelCard>
  );
}

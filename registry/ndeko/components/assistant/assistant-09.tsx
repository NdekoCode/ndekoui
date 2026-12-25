'use client';

import { useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  FileTextIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { Bubble, Thinking } from './_parts/bubble';
import { ENTER, HINT, PICK, PanelCard, WELL } from './_parts/panel';

const READ_MS = 1_100;

const CITE =
  'bg-primary/10 text-primary hover:bg-primary/20 focus-visible:ring-ring/40 ms-1 inline-flex h-5 cursor-pointer items-center rounded-md px-1.5 align-middle text-xs font-medium tabular-nums transition-colors duration-150 outline-none focus-visible:ring-2';

const PAGES = [
  {
    title: '1. The rooms',
    lines: [
      'The lease covers the ground floor and the cellar.',
      'The yard is shared with the bakery next door.',
      'Bicycles are kept in the yard, never in the hall.',
    ],
  },
  {
    title: '2. Rent',
    lines: [
      'The rent is 1,450 a month, paid on the first.',
      'It rises once a year, by 2 percent at most.',
      'Heating is included from October to April.',
    ],
  },
  {
    title: '3. Repairs',
    lines: [
      'The owner repairs the roof, the walls and the pipes.',
      'The tenant replaces broken windows within ten days.',
      'Small holes in the walls are filled before leaving.',
    ],
  },
  {
    title: '4. Leaving',
    lines: [
      'Either side gives three months of notice in writing.',
      'The deposit is returned within thirty days.',
      'Shelves fixed by the tenant may stay if both agree.',
    ],
  },
];

type Claim = {
  text: string;
  page: number;
  line: number;
};

type Question = {
  ask: string;
  claims: Claim[];
};

const QUESTIONS: Question[] = [
  {
    ask: 'How much notice do I give?',
    claims: [
      { text: 'Three months, in writing.', page: 3, line: 0 },
      {
        text: 'Your deposit then comes back within thirty days.',
        page: 3,
        line: 1,
      },
    ],
  },
  {
    ask: 'Can the rent go up?',
    claims: [
      {
        text: 'Yes, once a year and by 2 percent at most.',
        page: 1,
        line: 1,
      },
    ],
  },
  {
    ask: 'Who pays for a broken window?',
    claims: [
      { text: 'You do, within ten days.', page: 2, line: 1 },
      {
        text: 'The owner covers the roof, the walls and the pipes.',
        page: 2,
        line: 0,
      },
    ],
  },
  { ask: 'May I keep a dog?', claims: [] },
];

const LAST_PAGE = PAGES.length - 1;

type AnswerProps = {
  claims: Claim[];
  onShow: (claim: Claim) => void;
};

function Answer({ claims, onShow }: AnswerProps) {
  return (
    <Bubble>
      {claims.map((claim) => (
        <p key={claim.text} className='mb-1.5'>
          {claim.text}
          <button
            type='button'
            className={CITE}
            aria-label={`Show the line on page ${claim.page + 1}`}
            onClick={() => onShow(claim)}
          >
            Page {claim.page + 1}
          </button>
        </p>
      ))}
      {claims.length === 0 && (
        <p>
          The lease does not say. I read the four pages and found nothing about
          animals, so ask the owner.
        </p>
      )}
    </Bubble>
  );
}

export default function Assistant09() {
  const [asked, setAsked] = useState<Question | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [page, setPage] = useState(0);
  const [cited, setCited] = useState<Claim | null>(null);
  const { schedule, clearAll } = useTimeouts();
  const current = PAGES[page];

  function show(claim: Claim) {
    setPage(claim.page);
    setCited(claim);
  }

  function answer(question: Question) {
    setIsReading(false);
    const first = question.claims.at(0);
    if (first) {
      show(first);
    }
  }

  function ask(question: Question) {
    setAsked(question);
    setCited(null);
    setIsReading(true);
    clearAll();
    schedule(() => answer(question), READ_MS);
  }

  return (
    <PanelCard
      className='max-w-3xl'
      title='Ask the lease'
      hint='Each answer names its page. Press the page to read the line itself.'
      note='Fictional document, prepared answers.'
    >
      <div className='grid gap-5 md:grid-cols-2'>
        <div className='flex min-w-0 flex-col gap-4'>
          <div className='flex flex-wrap gap-1.5'>
            {QUESTIONS.map((question) => {
              const isPicked = question === asked;
              return (
                <button
                  key={question.ask}
                  type='button'
                  aria-pressed={isPicked}
                  className={cn(
                    PICK,
                    'cursor-pointer px-2.5 py-1.5 text-[13px]',
                    isPicked && 'bg-primary/10',
                    !isPicked && 'bg-foreground/5 hover:bg-foreground/10'
                  )}
                  onClick={() => ask(question)}
                >
                  {question.ask}
                </button>
              );
            })}
          </div>
          <div aria-live='polite' className='flex min-h-32 flex-col gap-3'>
            {!asked && <p className={HINT}>Choose a question to start.</p>}
            {isReading && <Thinking label='Reading 4 pages' />}
            {asked && !isReading && (
              <Answer key={asked.ask} claims={asked.claims} onShow={show} />
            )}
          </div>
        </div>
        <section
          aria-label='Lease'
          className={cn(WELL, 'flex flex-col gap-2 p-2')}
        >
          <div className='flex items-center gap-1 ps-1.5'>
            <FileTextIcon className='text-muted-foreground size-4' />
            <span className='min-w-0 flex-1 truncate text-[13px] font-medium'>
              lease-mill-street.pdf
            </span>
            <Button
              size='icon-sm'
              variant='ghost'
              aria-label='Previous page'
              disabled={page === 0}
              focusableWhenDisabled
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              size='icon-sm'
              variant='ghost'
              aria-label='Next page'
              disabled={page === LAST_PAGE}
              focusableWhenDisabled
              onClick={() => setPage(page + 1)}
            >
              <ChevronRightIcon />
            </Button>
          </div>
          <article
            key={page}
            className={cn(
              ENTER,
              'bg-card flex min-h-56 flex-col gap-3 rounded-md p-5 text-[13px] leading-relaxed'
            )}
          >
            <h4 className='font-medium'>{current.title}</h4>
            {current.lines.map((text, line) => {
              const isCited = cited?.page === page && cited.line === line;
              return (
                <p
                  key={line}
                  className={cn(
                    '-mx-1.5 rounded-sm px-1.5 transition-colors duration-300',
                    isCited && 'bg-primary/15'
                  )}
                >
                  {text}
                </p>
              );
            })}
          </article>
          <p
            aria-live='polite'
            className={cn(HINT, 'text-center tabular-nums')}
          >
            Page {page + 1} of {PAGES.length}
          </p>
        </section>
      </div>
    </PanelCard>
  );
}

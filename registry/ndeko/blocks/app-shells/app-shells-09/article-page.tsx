'use client';

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import type { Article, Part } from './data';
import {
  articleOf,
  judge,
  neighborOf,
  openArticle,
  THANKS,
  type ReaderProps,
} from './model';

const TURN =
  'bg-foreground/[0.03] hover:bg-foreground/[0.06] focus-visible:ring-ring/25 flex min-w-0 cursor-pointer flex-col gap-1 rounded-lg p-3 outline-none transition-colors duration-150 focus-visible:ring-[3px]';

type PartSectionProps = {
  part: Part;
};

function PartSection({ part }: PartSectionProps) {
  const hasSteps = part.steps.length > 0;

  return (
    <section id={part.id} className='flex scroll-mt-6 flex-col gap-2'>
      <h2 className='text-base font-semibold'>{part.title}</h2>
      <p className='text-sm leading-relaxed text-pretty'>{part.text}</p>
      {hasSteps && (
        <ol className='mt-1 flex flex-col gap-2'>
          {part.steps.map((step, index) => (
            <li key={step} className='flex items-start gap-2.5 text-sm'>
              <span
                aria-hidden='true'
                className='bg-foreground/[0.06] text-muted-foreground flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums'
              >
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Verdicts({ reader, setReader }: ReaderProps) {
  const { id } = articleOf(reader);
  const verdict = reader.verdicts[id];

  if (verdict) {
    return (
      <p className='text-muted-foreground flex h-8 items-center text-[13px]'>
        {THANKS[verdict]}
      </p>
    );
  }

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <p className='text-muted-foreground text-[13px]'>Did this page help</p>
      <Button
        variant='outline'
        size='sm'
        onClick={() => setReader((now) => judge(now, 'helpful'))}
      >
        <ThumbsUpIcon />
        It helped
      </Button>
      <Button
        variant='outline'
        size='sm'
        onClick={() => setReader((now) => judge(now, 'unclear'))}
      >
        <ThumbsDownIcon />
        Still unclear
      </Button>
    </div>
  );
}

function Turns({ reader, setReader }: ReaderProps) {
  const previous = neighborOf(reader, -1);
  const next = neighborOf(reader, 1);

  function open(article: Article) {
    setReader((now) => openArticle(now, article.id));
  }

  return (
    <nav aria-label='Neighbor pages' className='grid grid-cols-2 gap-2'>
      {previous && (
        <button
          type='button'
          onClick={() => open(previous)}
          className={cn(TURN, 'text-left')}
        >
          <span className='text-muted-foreground flex items-center gap-1 text-xs'>
            <ArrowLeftIcon className='size-3.5' />
            Before
          </span>
          <span className='truncate text-[13px] font-medium'>
            {previous.title}
          </span>
        </button>
      )}
      {next && (
        <button
          type='button'
          onClick={() => open(next)}
          className={cn(TURN, 'col-start-2 items-end text-right')}
        >
          <span className='text-muted-foreground flex items-center gap-1 text-xs'>
            After
            <ArrowRightIcon className='size-3.5' />
          </span>
          <span className='max-w-full truncate text-[13px] font-medium'>
            {next.title}
          </span>
        </button>
      )}
    </nav>
  );
}

export function ArticlePage({ reader, setReader }: ReaderProps) {
  const article = articleOf(reader);

  return (
    <article className='mx-auto flex w-full max-w-2xl min-w-0 flex-1 flex-col gap-8 px-5 py-8 transition-opacity duration-200 starting:opacity-0'>
      <div className='flex flex-col gap-2'>
        <p className='text-muted-foreground text-xs font-medium'>
          {article.section}
        </p>
        <h1 className='text-2xl font-semibold text-balance'>{article.title}</h1>
        <p className='text-muted-foreground text-[15px] leading-relaxed text-pretty'>
          {article.lead}
        </p>
      </div>
      {article.parts.map((part) => (
        <PartSection key={part.id} part={part} />
      ))}
      <Verdicts reader={reader} setReader={setReader} />
      <Turns reader={reader} setReader={setReader} />
    </article>
  );
}

'use client';

import { useState } from 'react';

import {
  ArrowLeftIcon,
  FileTextIcon,
  LinkIcon,
  QuoteIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';

import { CARD, ENTER } from './_parts/library';

const LINK =
  'text-primary-ink decoration-primary/30 hover:decoration-primary focus-visible:ring-ring/30 cursor-pointer rounded-[3px] underline underline-offset-4 outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const BACKLINK =
  'hover:bg-foreground/[0.04] focus-visible:ring-ring/25 flex w-full cursor-pointer flex-col gap-1 rounded-md px-2.5 py-2 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const HEADING =
  'text-muted-foreground flex items-center gap-1.5 px-2.5 text-xs tabular-nums';

type Page = {
  title: string;
  body: string;
};

type Reference = {
  title: string;
  excerpt: string;
};

const FIRST_PAGES: readonly Page[] = [
  {
    title: 'Seed library',
    body: 'Members borrow a packet in spring and return twice as much in autumn. Every packet follows the [[Label format]].\n\nDrying happens in the [[Tool shed]], away from the window.',
  },
  {
    title: 'Label format',
    body: 'Name, year, plot, and the initials of whoever saved it. Pencil only: ink fades.',
  },
  {
    title: 'Tool shed',
    body: 'Shelves on the north wall. The key hangs in the greenhouse.\n\nThe top shelf is kept for the [[Seed library]].',
  },
  {
    title: 'Autumn swap',
    body: 'Tables outside if it is dry. We bring the leftovers of the [[Seed library]] and print one Label format card per table.',
  },
];

const FIRST_TITLE = FIRST_PAGES[0].title;

const LINK_MARK = /\[\[(.+?)\]\]/;

const SENTENCE = /[^.\n]*[.\n]|[^.\n]+$/g;

function linkMarkOf(title: string) {
  return `[[${title}]]`;
}

function excerptWith(body: string, needle: string) {
  const sentences = body.match(SENTENCE) ?? [];
  const found = sentences.find((sentence) => sentence.includes(needle));
  return found?.replace(/\[\[|\]\]/g, '').trim();
}

function backlinksOf(pages: readonly Page[], title: string) {
  const references: Reference[] = [];
  for (const page of pages) {
    const excerpt = excerptWith(page.body, linkMarkOf(title));
    if (excerpt) {
      references.push({ title: page.title, excerpt });
    }
  }
  return references;
}

function mentionsOf(pages: readonly Page[], title: string) {
  const references: Reference[] = [];
  for (const page of pages) {
    const unlinked = page.body.replaceAll(linkMarkOf(title), '');
    const excerpt = excerptWith(unlinked, title);
    if (excerpt && page.title !== title) {
      references.push({ title: page.title, excerpt });
    }
  }
  return references;
}

type PageBodyProps = {
  body: string;
  onOpen: (title: string) => void;
};

function PageBody({ body, onOpen }: PageBodyProps) {
  const parts = body.split(LINK_MARK);
  return (
    <p className='text-sm leading-7 whitespace-pre-line'>
      {parts.map((part, index) => {
        const isLink = index % 2 === 1;
        if (!isLink) {
          return <span key={index}>{part}</span>;
        }
        return (
          <button
            key={index}
            type='button'
            className={LINK}
            onClick={() => onOpen(part)}
          >
            {part}
          </button>
        );
      })}
    </p>
  );
}

export default function Notes09() {
  const [pages, setPages] = useState(FIRST_PAGES);
  const [trail, setTrail] = useState<readonly string[]>([FIRST_TITLE]);
  const current = trail.at(-1) ?? FIRST_TITLE;
  const previous = trail.at(-2);
  const page = pages.find((listed) => listed.title === current);
  const backlinks = backlinksOf(pages, current);
  const mentions = mentionsOf(pages, current);

  function open(title: string) {
    setTrail([...trail, title]);
  }

  function linkMention(from: string) {
    const next = pages.map((listed) => {
      if (listed.title !== from) {
        return listed;
      }
      const body = listed.body.replace(current, linkMarkOf(current));
      return { ...listed, body };
    });
    setPages(next);
  }

  return (
    <section
      aria-label='Linked notes'
      className={cn(CARD, 'w-full max-w-lg p-1.5')}
    >
      <div className='flex min-h-72 flex-col gap-3 p-4'>
        <div className='-ml-2 flex h-8 items-center'>
          {previous && (
            <Button
              variant='ghost'
              size='sm'
              className='text-muted-foreground'
              onClick={() => setTrail(trail.slice(0, -1))}
            >
              <ArrowLeftIcon />
              {previous}
            </Button>
          )}
        </div>
        <article key={current} className={cn(ENTER, 'flex flex-col gap-3')}>
          <h3 className='text-xl font-semibold'>{current}</h3>
          <PageBody body={page?.body ?? ''} onOpen={open} />
        </article>
      </div>
      <div className='bg-foreground/[0.03] flex flex-col gap-4 rounded-lg px-1.5 py-3'>
        <div className='flex flex-col gap-1'>
          <h4 className={HEADING}>
            <LinkIcon className='size-3.5' />
            {countOf(backlinks.length, 'backlink')}
          </h4>
          {backlinks.length === 0 && (
            <p className='text-muted-foreground px-2.5 py-1 text-[13px]'>
              No note links here yet.
            </p>
          )}
          {backlinks.map((reference) => (
            <button
              key={reference.title}
              type='button'
              className={BACKLINK}
              onClick={() => open(reference.title)}
            >
              <span className='flex items-center gap-1.5 text-[13px] font-medium'>
                <FileTextIcon className='text-muted-foreground size-3.5' />
                {reference.title}
              </span>
              <span className='text-muted-foreground line-clamp-2 text-xs'>
                {reference.excerpt}
              </span>
            </button>
          ))}
        </div>
        {mentions.length > 0 && (
          <div className='flex flex-col gap-1'>
            <h4 className={HEADING}>
              <QuoteIcon className='size-3.5' />
              Mentioned without a link
            </h4>
            {mentions.map((reference) => (
              <div
                key={reference.title}
                className='flex items-center gap-3 px-2.5 py-1.5'
              >
                <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                  <span className='truncate text-[13px] font-medium'>
                    {reference.title}
                  </span>
                  <span className='text-muted-foreground line-clamp-2 text-xs'>
                    {reference.excerpt}
                  </span>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => linkMention(reference.title)}
                >
                  Link it
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

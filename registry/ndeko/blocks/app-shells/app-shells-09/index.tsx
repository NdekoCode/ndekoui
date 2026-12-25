'use client';

import { useState } from 'react';

import { CheckIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/registry/ndeko/ui/sidebar';

import { ArticlePage } from './article-page';
import { Contents } from './contents';
import type { Article } from './data';
import {
  articleOf,
  FIRST_READER,
  isRead,
  readLabelOf,
  toggleRead,
  type ReaderProps,
} from './model';

const OUTLINE_LINK =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/25 block rounded-md px-2 py-1 text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px]';

type OutlineProps = {
  article: Article;
};

function Outline({ article }: OutlineProps) {
  return (
    <nav
      aria-label='On this page'
      className='sticky top-0 hidden w-52 shrink-0 self-start px-3 py-9 @5xl/sidebar:block'
    >
      <p className='px-2 pb-1.5 text-xs font-medium'>On this page</p>
      <ul className='flex flex-col'>
        {article.parts.map((part) => (
          <li key={part.id}>
            <a href={`#${part.id}`} className={OUTLINE_LINK}>
              {part.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function DocsBar({ reader, setReader }: ReaderProps) {
  const article = articleOf(reader);
  const isArticleRead = isRead(reader, article.id);

  return (
    <header className='flex h-14 shrink-0 items-center gap-2 px-3'>
      <SidebarTrigger label='Toggle the contents' />
      <p className='min-w-0 flex-1 truncate text-[13px] font-medium'>
        {article.title}
      </p>
      <Button
        variant='outline'
        size='sm'
        aria-pressed={isArticleRead}
        onClick={() => setReader(toggleRead)}
      >
        {isArticleRead && <CheckIcon className='text-success-foreground' />}
        {readLabelOf(isArticleRead)}
      </Button>
    </header>
  );
}

export default function AppShells09() {
  const [reader, setReader] = useState(FIRST_READER);
  const article = articleOf(reader);

  return (
    <div className='bg-background text-foreground h-dvh w-full overflow-hidden'>
      <SidebarProvider className='h-full'>
        <Contents reader={reader} setReader={setReader} />
        <SidebarInset>
          <DocsBar reader={reader} setReader={setReader} />
          <main
            key={article.id}
            className='flex min-h-0 flex-1 overflow-y-auto scroll-smooth motion-reduce:scroll-auto'
          >
            <ArticlePage reader={reader} setReader={setReader} />
            <Outline article={article} />
          </main>
        </SidebarInset>
      </SidebarProvider>
      <LiveRegion message={reader.spoken} />
    </div>
  );
}

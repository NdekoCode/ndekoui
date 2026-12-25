'use client';

import { useState } from 'react';

import { ChevronRightIcon } from '@/registry/ndeko/lib/icons';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { SidebarInset, SidebarProvider } from '@/registry/ndeko/ui/sidebar';

import type { Line, Page } from './data';
import { PageIcon } from './glyphs';
import {
  childrenOf,
  currentPageOf,
  FIRST_SHELL,
  openPage,
  toggleSearch,
} from './model';
import { Navigation } from './navigation';
import { Search } from './search';
import { useSearchShortcut } from './shortcut';
import { TopBar } from './top-bar';

const TILE =
  'bg-foreground/[0.03] hover:bg-foreground/[0.06] focus-visible:ring-ring/25 flex cursor-pointer items-center gap-3 rounded-lg p-3 text-left outline-none transition-[background-color,scale] duration-150 focus-visible:ring-[3px] active:scale-[0.99] motion-reduce:transition-none';

const ICON =
  'keycap-3d text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4';

type PageTileProps = {
  page: Page;
  onOpen: () => void;
};

function PageTile({ page, onOpen }: PageTileProps) {
  return (
    <button type='button' onClick={onOpen} className={TILE}>
      <span aria-hidden='true' className={ICON}>
        <PageIcon id={page.id} />
      </span>
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{page.label}</span>
        <span className='text-muted-foreground truncate text-xs'>
          {page.summary}
        </span>
      </span>
      <ChevronRightIcon className='text-muted-foreground size-4 shrink-0' />
    </button>
  );
}

type LineRowProps = {
  line: Line;
};

function LineRow({ line }: LineRowProps) {
  return (
    <li className='odd:bg-foreground/[0.025] flex items-center gap-3 rounded-lg px-3 py-2.5'>
      <div className='min-w-0 flex-1'>
        <p className='truncate text-[13px] font-medium'>{line.title}</p>
        <p className='text-muted-foreground truncate text-xs'>{line.hint}</p>
      </div>
      <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
        {line.meta}
      </span>
    </li>
  );
}

type PageBodyProps = {
  page: Page;
  onOpen: (id: string) => void;
};

function PageBody({ page, onOpen }: PageBodyProps) {
  return (
    <div className='mx-auto flex w-full max-w-2xl flex-col gap-5 px-5 pt-6 pb-10 transition-opacity duration-200 starting:opacity-0'>
      <div className='flex flex-col gap-1'>
        <h1 className='text-xl font-semibold text-balance'>{page.label}</h1>
        <p className='text-muted-foreground text-[13px]'>{page.summary}</p>
      </div>
      <div className='grid gap-2 sm:grid-cols-2'>
        {childrenOf(page.id).map((child) => (
          <PageTile
            key={child.id}
            page={child}
            onOpen={() => onOpen(child.id)}
          />
        ))}
      </div>
      <ul className='flex flex-col'>
        {page.lines.map((line) => (
          <LineRow key={line.title} line={line} />
        ))}
      </ul>
    </div>
  );
}

export default function AppShells05() {
  const [shell, setShell] = useState(FIRST_SHELL);
  const page = currentPageOf(shell);

  useSearchShortcut(() => setShell(toggleSearch));

  return (
    <div className='bg-sidebar text-foreground h-dvh w-full overflow-hidden'>
      <SidebarProvider className='h-full'>
        <Navigation shell={shell} setShell={setShell} />
        <SidebarInset>
          <TopBar shell={shell} setShell={setShell} />
          <main className='min-h-0 flex-1 overflow-y-auto'>
            <PageBody
              key={page.id}
              page={page}
              onOpen={(id) => setShell((now) => openPage(now, id))}
            />
          </main>
        </SidebarInset>
      </SidebarProvider>
      <Search shell={shell} setShell={setShell} />
      <LiveRegion message={shell.spoken} />
    </div>
  );
}

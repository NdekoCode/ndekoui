'use client';

import { useRef, useState } from 'react';

import { usePrefersReducedMotion } from '@/registry/ndeko/hooks/use-prefers-reduced-motion';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/registry/ndeko/ui/sidebar';

import { BrandRow, DemoFrame, PageBar } from './_parts/demo';

type Chapter = {
  id: string;
  title: string;
  part: string;
  text: string;
};

const CHAPTERS: Chapter[] = [
  {
    id: 'welcome',
    title: 'Welcome',
    part: 'Start',
    text: 'Harbor keeps your orders, stock and parcels in one place. This guide takes about ten minutes.',
  },
  {
    id: 'install',
    title: 'Install the app',
    part: 'Start',
    text: 'Download the app for your computer, open it and sign in with your work email.',
  },
  {
    id: 'first-order',
    title: 'Your first order',
    part: 'Start',
    text: 'Press New order, pick a customer and add at least one product. The total updates as you type.',
  },
  {
    id: 'customers',
    title: 'Customers',
    part: 'Everyday work',
    text: 'A customer holds addresses, notes and past orders. Two customers can be merged when they are the same.',
  },
  {
    id: 'stock',
    title: 'Stock counts',
    part: 'Everyday work',
    text: 'Count one shelf at a time. The app compares your count with the expected number and shows the gap.',
  },
  {
    id: 'returns',
    title: 'Returns',
    part: 'Everyday work',
    text: 'Open the order, choose the lines that come back and print the label for the parcel.',
  },
  {
    id: 'api',
    title: 'Connect your code',
    part: 'Go further',
    text: 'Create a key in the settings, then send it with every call. A key can be limited to reading.',
  },
  {
    id: 'export',
    title: 'Export data',
    part: 'Go further',
    text: 'Every list has an export button. Large exports arrive by email when they are ready.',
  },
];

const PARTS = ['Start', 'Everyday work', 'Go further'];

// NOTE: this is the h-60 of CHAPTER, in pixels.
const CHAPTER_HEIGHT = 240;

const LOOK_AHEAD = 80;

const CHAPTER = 'flex h-60 flex-col gap-2 overflow-hidden pt-4';

const PAGE =
  'relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-64';

const PROGRESS =
  'bg-primary h-full origin-left transition-transform duration-150 motion-reduce:transition-none';

function chaptersIn(part: string) {
  return CHAPTERS.filter((chapter) => chapter.part === part);
}

function indexAt(scrollTop: number) {
  const position = (scrollTop + LOOK_AHEAD) / CHAPTER_HEIGHT;
  const index = Math.max(0, Math.floor(position));
  return Math.min(index, CHAPTERS.length - 1);
}

function progressStyleOf(index: number) {
  const share = (index + 1) / CHAPTERS.length;
  return { transform: `scaleX(${share})` };
}

function behaviorOf(shouldReduceMotion: boolean | null): ScrollBehavior {
  if (shouldReduceMotion) {
    return 'instant';
  }
  return 'smooth';
}

export default function Sidebar13() {
  const pageRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const shouldReduceMotion = usePrefersReducedMotion();
  const openChapter = CHAPTERS[current];

  function scrollTo(chapter: Chapter) {
    const index = CHAPTERS.indexOf(chapter);
    pageRef.current?.scrollTo({
      top: index * CHAPTER_HEIGHT,
      behavior: behaviorOf(shouldReduceMotion),
    });
  }

  function followScroll(event: React.UIEvent<HTMLDivElement>) {
    const index = indexAt(event.currentTarget.scrollTop);
    setCurrent(index);
  }

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar label='Guide chapters'>
          <SidebarHeader>
            <BrandRow name='Harbor guide' />
          </SidebarHeader>
          <SidebarContent>
            {PARTS.map((part) => (
              <SidebarGroup key={part} className='py-1'>
                <SidebarGroupLabel>{part}</SidebarGroupLabel>
                <SidebarMenu>
                  {chaptersIn(part).map((chapter) => (
                    <SidebarMenuItem key={chapter.id}>
                      <SidebarMenuButton
                        size='sm'
                        isActive={chapter === openChapter}
                        className='font-normal'
                        onClick={() => scrollTo(chapter)}
                      >
                        <span className='min-w-0 flex-1 truncate'>
                          {chapter.title}
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            ))}
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <PageBar title={openChapter.title}>
            <span className='text-muted-foreground text-xs tabular-nums'>
              {current + 1} of {CHAPTERS.length}
            </span>
          </PageBar>
          <div
            aria-hidden='true'
            className='bg-foreground/[0.05] h-0.5 shrink-0 overflow-hidden'
          >
            <div className={PROGRESS} style={progressStyleOf(current)} />
          </div>
          <div
            ref={pageRef}
            role='region'
            aria-label='Guide'
            tabIndex={0}
            className={PAGE}
            onScroll={followScroll}
          >
            {CHAPTERS.map((chapter) => (
              <section key={chapter.id} className={CHAPTER}>
                <p className='text-muted-foreground text-xs'>{chapter.part}</p>
                <h3 className='text-lg leading-tight font-semibold'>
                  {chapter.title}
                </h3>
                <p className='max-w-prose text-[13px] leading-relaxed'>
                  {chapter.text}
                </p>
              </section>
            ))}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DemoFrame>
  );
}

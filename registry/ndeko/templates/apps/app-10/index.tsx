'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { Canvas } from './canvas';
import { useKeptFocus } from './dom';
import { beat, escape, STARTING_STUDIO, type Studio } from './model';
import { Sidebar } from './sidebar';
import { Thread } from './thread';

const BEAT_MS = 45;

const CANVAS_SIDE =
  'bg-card absolute inset-0 z-20 min-w-0 flex-col transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none @6xl:static @6xl:flex @6xl:flex-1 @6xl:rounded-xl @6xl:shadow-[0_1px_2px_rgb(0_0_0/0.04)] @6xl:hairline-ring @6xl:ring-border';

const THREAD_SIDE =
  'outline-none bg-background @3xl:hairline-ring @3xl:ring-border flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden @3xl:rounded-xl';

function threadLookOf(isCanvasOpen: boolean) {
  if (isCanvasOpen) {
    return 'invisible @6xl:visible';
  }
  return undefined;
}

function canvasLookOf(isOpen: boolean) {
  if (isOpen) {
    return 'flex';
  }
  return 'hidden';
}

type Place = Pick<Studio, 'editing' | 'isSideOpen' | 'isCanvasOpen'>;

function landingsOf(before: Place, now: Place) {
  const landings: string[] = [];
  if (now.editing !== null) {
    landings.push("textarea[aria-label='Edit this passage']");
  }
  if (before.editing !== null) {
    landings.push(`[data-passage='${before.editing}']`);
  }
  if (now.isSideOpen) {
    landings.push("[data-sheet-close='projects']");
  }
  if (now.isCanvasOpen) {
    landings.push("[aria-label='Close the canvas']");
  }
  if (before.isSideOpen) {
    landings.push("[aria-label='Open projects and files']");
  }
  if (before.isCanvasOpen) {
    landings.push("[aria-label='Open the canvas']");
  }
  return landings;
}

// NOTE: a menu is drawn outside the page, yet its keys reach the page: Escape there closes the menu and nothing else.
function isEscapeInside(event: React.KeyboardEvent<HTMLElement>) {
  const target = event.target;
  const isInside =
    target instanceof Node && event.currentTarget.contains(target);
  return event.key === 'Escape' && isInside;
}

export default function App10() {
  const [studio, setStudio] = useState(STARTING_STUDIO);
  const keepFocus = useKeptFocus<Place>(studio, landingsOf);
  const { isSideOpen, isCanvasOpen } = studio;
  const isStreaming = studio.stream !== null;

  useEffect(() => {
    if (!isStreaming) {
      return;
    }
    const timer = setInterval(() => setStudio(beat), BEAT_MS);
    return () => clearInterval(timer);
  }, [isStreaming]);

  function handleKeys(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!isEscapeInside(event)) {
      return;
    }
    // NOTE: the sheet may have closed itself on this key already, which must not also stop the answer behind it.
    if (isSideOpen) {
      closeSide();
    } else {
      setStudio(escape);
    }
    keepFocus();
  }

  function closeSide() {
    setStudio((current) => ({ ...current, isSideOpen: false }));
  }

  return (
    <div
      tabIndex={-1}
      onClick={keepFocus}
      onKeyDown={handleKeys}
      className='bg-sidebar text-foreground @container h-dvh min-h-[40rem] w-full overflow-hidden outline-none'
    >
      <div className='relative flex h-full overflow-hidden'>
        <div inert={isSideOpen} className='flex min-w-0 flex-1'>
          <aside
            aria-label='Projects and files'
            className='hidden w-60 shrink-0 @3xl:block'
          >
            <Sidebar studio={studio} setStudio={setStudio} />
          </aside>
          <div className='flex min-w-0 flex-1 gap-2 @3xl:py-2 @3xl:pe-2'>
            <main
              tabIndex={-1}
              className={cn(THREAD_SIDE, threadLookOf(isCanvasOpen))}
            >
              <Thread studio={studio} setStudio={setStudio} />
            </main>
            <section
              aria-label='Canvas'
              className={cn(CANVAS_SIDE, canvasLookOf(isCanvasOpen))}
            >
              <Canvas studio={studio} setStudio={setStudio} />
            </section>
          </div>
        </div>
        <InlineSheet
          name='projects'
          label='Projects and files'
          closeLabel='Close projects and files'
          side='start'
          isOpen={isSideOpen}
          className='@3xl:hidden'
          panelClassName='bg-sidebar'
          onClose={closeSide}
        >
          <Sidebar studio={studio} setStudio={setStudio} />
        </InlineSheet>
        <LiveRegion message={studio.spoken} />
      </div>
    </div>
  );
}

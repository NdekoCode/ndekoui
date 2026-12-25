'use client';

import { useEffect, useState } from 'react';

import { Badge } from '@/registry/ndeko/ui/badge';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments } from '@/registry/ndeko/ui/segments';

import { STUDIO_NAME } from './data';
import { Viewer } from './detail';
import { useKeptFocus } from './dom';
import {
  beat,
  close,
  isRunning,
  SHELVES,
  showShelf,
  STARTING_STUDIO,
  type Shelf,
  type Studio,
  type StudioProps,
} from './model';
import { PromptBar } from './prompt-bar';
import { SettingsPanel } from './settings-panel';
import { Collection, Generations } from './shelves';

const BEAT_MS = 110;

const SHELF_SEGMENTS = SHELVES.map((shelf) => ({ value: shelf, label: shelf }));

function Stage({ studio, setStudio }: StudioProps) {
  if (studio.open !== null) {
    return <Viewer studio={studio} setStudio={setStudio} />;
  }
  if (studio.shelf === 'Collection') {
    return <Collection studio={studio} setStudio={setStudio} />;
  }
  return <Generations studio={studio} setStudio={setStudio} />;
}

type Place = Pick<Studio, 'open' | 'isSettingsOpen'>;

function landingsOf(before: Place, now: Place) {
  const landings: string[] = [];
  if (now.isSettingsOpen) {
    landings.push("[data-sheet-close='settings']");
  }
  if (before.isSettingsOpen) {
    landings.push("button[aria-label='Settings']");
  }
  if (now.open !== null) {
    landings.push("section[aria-label='Picture']");
  }
  if (before.open !== null) {
    landings.push(`[data-picture='${before.open}']`);
  }
  return landings;
}

export default function App11() {
  const [studio, setStudio] = useState(STARTING_STUDIO);
  const keepFocus = useKeptFocus<Place>(studio, landingsOf);
  const { isSettingsOpen } = studio;
  const isDetailOpen = studio.open !== null;
  const isDrawing = isRunning(studio);

  useEffect(() => {
    if (!isDrawing) {
      return;
    }
    const timer = setInterval(() => setStudio(beat), BEAT_MS);
    return () => clearInterval(timer);
  }, [isDrawing]);

  function handleKeys(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      setStudio(close);
      keepFocus();
    }
  }

  function changeShelf(shelf: Shelf) {
    setStudio((current) => showShelf(current, shelf));
  }

  function closeSettings() {
    setStudio((current) => ({ ...current, isSettingsOpen: false }));
  }

  return (
    <div
      tabIndex={-1}
      onClick={keepFocus}
      onKeyDown={handleKeys}
      className='bg-background text-foreground @container h-dvh min-h-[40rem] w-full overflow-hidden outline-none'
    >
      <div className='relative flex h-full overflow-hidden'>
        <div inert={isSettingsOpen} className='flex min-w-0 flex-1'>
          <aside
            aria-label='Settings'
            className='bg-sidebar hidden w-64 shrink-0 overflow-y-auto @4xl:block'
          >
            <SettingsPanel studio={studio} setStudio={setStudio} />
          </aside>
          <div className='relative flex min-w-0 flex-1 flex-col'>
            <header className='flex h-14 shrink-0 items-center gap-3 px-4'>
              <CompanyMark seed={STUDIO_NAME} className='size-6 rounded-md' />
              <h1 className='text-sm font-semibold'>{STUDIO_NAME}</h1>
              <Badge variant='secondary' className='hidden @xl:inline-flex'>
                Generated patterns
              </Badge>
              <Segments
                label='Shelf'
                value={studio.shelf}
                segments={SHELF_SEGMENTS}
                onValueChange={changeShelf}
                className='ms-auto'
              />
            </header>
            <main
              tabIndex={-1}
              className='@container min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-48 outline-none'
            >
              <Stage studio={studio} setStudio={setStudio} />
            </main>
            {!isDetailOpen && (
              <div className='pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-4 *:pointer-events-auto'>
                <PromptBar studio={studio} setStudio={setStudio} />
              </div>
            )}
          </div>
        </div>
        <InlineSheet
          name='settings'
          label='Settings'
          closeLabel='Close the settings'
          side='bottom'
          isOpen={isSettingsOpen}
          className='@4xl:hidden'
          panelClassName='max-h-[calc(100%-1rem)] overflow-y-auto'
          onClose={closeSettings}
        >
          <SettingsPanel studio={studio} setStudio={setStudio} />
        </InlineSheet>
        <LiveRegion message={studio.spoken} />
      </div>
    </div>
  );
}

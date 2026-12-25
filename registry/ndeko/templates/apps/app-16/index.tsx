'use client';

import { useState } from 'react';

import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { FIRST_STUDIO, withKey, withRedo, withUndo } from './model';
import { PartOptions, PartTabs } from './parts';
import { Shelf } from './shelf';
import { Stage } from './stage';
import { TopBar } from './top-bar';

export default function App16() {
  const [studio, setStudio] = useState(FIRST_STUDIO);

  function actOnKey(event: React.KeyboardEvent) {
    const { key } = event;
    const isCommand = event.ctrlKey || event.metaKey;
    if (!isCommand) {
      setStudio((current) => withKey(current, key));
      return;
    }
    if (key.toLowerCase() !== 'z') {
      return;
    }
    event.preventDefault();
    if (event.shiftKey) {
      setStudio(withRedo);
      return;
    }
    setStudio(withUndo);
  }

  return (
    <div
      tabIndex={-1}
      onKeyDown={actOnKey}
      className='bg-sidebar text-foreground @container flex h-dvh min-h-[40rem] w-full flex-col overflow-hidden outline-none'
    >
      <TopBar studio={studio} setStudio={setStudio} />
      <div className='flex min-h-0 flex-1 flex-col @3xl:flex-row @3xl:px-3'>
        <main className='flex min-h-0 min-w-0 flex-1 flex-col'>
          <Stage studio={studio} setStudio={setStudio} />
          <Shelf studio={studio} setStudio={setStudio} />
        </main>
        <aside
          aria-label='Parts of the avatar'
          className='bg-card @3xl:hairline-ring @3xl:ring-border flex h-[42%] shrink-0 flex-col gap-2 rounded-t-2xl pt-2 @3xl:h-auto @3xl:w-96 @3xl:flex-row @3xl:rounded-xl @3xl:p-3 @3xl:shadow-[0_1px_2px_rgb(0_0_0/0.04)] @5xl:w-[28rem]'
        >
          <PartTabs studio={studio} setStudio={setStudio} />
          <div className='min-h-0 min-w-0 flex-1 overflow-y-auto px-2 pb-3 @3xl:px-0 @3xl:pb-0'>
            <PartOptions studio={studio} setStudio={setStudio} />
          </div>
        </aside>
      </div>
      <div className='max-@3xl:hidden h-3 shrink-0' />
      <LiveRegion message={studio.spoken} />
    </div>
  );
}

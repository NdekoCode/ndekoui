'use client';

import { useState } from 'react';

import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments } from '@/registry/ndeko/ui/segments';

import { CheckIns } from './check-ins';
import { EntryCard } from './entry-card';
import { Goals } from './goals';
import { dayTitleOf, FIRST_JOURNAL, VIEWS, withKey, type View } from './model';
import { Trends } from './trends';
import { ViewBar } from './view-bar';
import { WeekStrip } from './week-strip';

const VIEW_SEGMENTS = VIEWS.map((view) => ({ value: view, label: view }));

export default function App20() {
  const [journal, setJournal] = useState(FIRST_JOURNAL);
  const { view, spoken } = journal;

  function changeView(next: View) {
    setJournal((current) => ({ ...current, view: next }));
  }

  function actOnKey(event: React.KeyboardEvent) {
    const isCommand = event.ctrlKey || event.metaKey;
    if (isCommand) {
      return;
    }
    const { key } = event;
    setJournal((current) => withKey(current, key));
  }

  return (
    <div
      tabIndex={-1}
      onKeyDown={actOnKey}
      className='bg-sidebar text-foreground @container flex h-dvh min-h-[40rem] w-full flex-col overflow-hidden outline-none'
    >
      <div className='min-h-0 flex-1 overflow-y-auto'>
        <div className='mx-auto flex max-w-5xl flex-col gap-4 px-3 py-4 @3xl:gap-6 @3xl:px-6 @3xl:py-6'>
          <header className='flex items-center justify-between gap-4 px-1'>
            <div className='min-w-0'>
              <h1 className='truncate text-xl font-semibold'>
                {dayTitleOf(journal)}
              </h1>
              <p className='text-muted-foreground text-xs'>
                Daily journal, illustrative entries
              </p>
            </div>
            <Segments
              label='View'
              value={view}
              segments={VIEW_SEGMENTS}
              onValueChange={changeView}
              className='hidden @3xl:inline-flex'
            />
          </header>
          {view === 'Day' && (
            <>
              <WeekStrip journal={journal} setJournal={setJournal} />
              <div className='grid items-start gap-3 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'>
                <CheckIns journal={journal} setJournal={setJournal} />
                <EntryCard journal={journal} setJournal={setJournal} />
              </div>
            </>
          )}
          {view === 'Trends' && (
            <Trends journal={journal} setJournal={setJournal} />
          )}
          {view === 'Goals' && (
            <Goals journal={journal} setJournal={setJournal} />
          )}
        </div>
      </div>
      <ViewBar value={view} onChange={changeView} />
      <LiveRegion message={spoken} />
    </div>
  );
}

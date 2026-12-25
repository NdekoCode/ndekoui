'use client';

import { useEffect, useRef } from 'react';

import { useIsNarrow } from '@/registry/ndeko/hooks/use-is-narrow';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { focusLater, hasCommand, isFromLayer } from './dom';
import { renameInPlace } from './file-item';
import { FileList } from './file-list';
import {
  advanceUpload,
  goUp,
  onlySelectedOf,
  selectAll,
  startUpload,
  type Look,
} from './model';
import { MoveDialog } from './move-dialog';
import { deleteWithUndo } from './parts';
import { Preview } from './preview';
import { Sidebar } from './sidebar';
import { useStore, type Store } from './store';
import { createFolder, Toolbar } from './toolbar';
import { Uploads } from './uploads';

const SHEETS_BELOW_REM = 56;

const TICK_MS = 160;

function show(store: Store, look: Look) {
  store.act((cabinet) => ({ ...cabinet, look }));
}

function renameSelected(store: Store) {
  const item = onlySelectedOf(store.cabinet);
  if (item) {
    renameInPlace(store, item.id);
  }
}

function pressShortcut(store: Store, key: string) {
  switch (key) {
    case '/':
      focusLater('[data-file-search]');
      return true;
    case 'n':
      createFolder(store);
      return true;
    case 'u':
      store.act(startUpload);
      return true;
    case 'g':
      show(store, 'grid');
      return true;
    case 'l':
      show(store, 'list');
      return true;
    case 'F2':
      renameSelected(store);
      return true;
    case 'Delete':
    case 'Backspace':
      deleteWithUndo(store, store.cabinet.selected);
      return true;
    default:
      return false;
  }
}

function pressWithModifier(store: Store, key: string, isCommand: boolean) {
  const selectsAll = key === 'a' && isCommand;
  if (selectsAll) {
    store.act(selectAll);
    return true;
  }
  if (key === 'ArrowUp') {
    store.act(goUp);
    return true;
  }
  return false;
}

function pressKey(store: Store, event: React.KeyboardEvent) {
  const isCommand = hasCommand(event);
  const hasModifier = isCommand || event.altKey;
  if (hasModifier) {
    return pressWithModifier(store, event.key, isCommand);
  }
  return pressShortcut(store, event.key);
}

export default function App07() {
  const store = useStore();
  const { cabinet, act } = store;
  const rootRef = useRef<HTMLDivElement>(null);
  const isNarrow = useIsNarrow(rootRef, SHEETS_BELOW_REM);
  const isUploading = cabinet.uploads.length > 0;
  const isNavShown = isNarrow && cabinet.isNavOpen;
  const isPreviewShown = isNarrow && cabinet.isPreviewOpen;
  const isCovered = isNavShown || isPreviewShown;

  useEffect(() => {
    if (!isUploading) {
      return;
    }
    const timer = setInterval(() => act(advanceUpload), TICK_MS);
    return () => clearInterval(timer);
  }, [isUploading, act]);

  function press(event: React.KeyboardEvent) {
    if (isFromLayer(event)) {
      return;
    }
    const isDone = pressKey(store, event);
    if (isDone) {
      event.preventDefault();
    }
  }

  function closeNav() {
    act((current) => ({ ...current, isNavOpen: false }));
    focusLater('[data-sheet-open="folders"]');
  }

  function closePreview() {
    act((current) => ({ ...current, isPreviewOpen: false }));
    focusLater('[data-file][aria-pressed="true"]');
  }

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      onKeyDown={press}
      className='bg-background text-foreground @container h-dvh min-h-[40rem] w-full outline-none'
    >
      <div className='relative flex h-full overflow-hidden'>
        <div inert={isCovered} className='flex min-w-0 flex-1'>
          <aside
            aria-label='Places'
            className='bg-sidebar flex w-56 shrink-0 p-2 @max-4xl:hidden'
          >
            <Sidebar store={store} />
          </aside>
          <main className='relative flex min-w-0 flex-1 flex-col'>
            <Toolbar store={store} />
            <FileList store={store} isNarrow={isNarrow} />
            <Uploads store={store} />
          </main>
          <aside
            aria-label='Preview'
            className='bg-foreground/[0.015] flex w-60 shrink-0 p-3 @max-4xl:hidden @6xl:w-72'
          >
            <Preview store={store} />
          </aside>
        </div>
        <InlineSheet
          name='folders'
          label='Folders'
          closeLabel='Close the folders'
          side='start'
          isOpen={isNavShown}
          onClose={closeNav}
          className='@4xl:hidden'
          panelClassName='bg-sidebar gap-1 p-2'
        >
          {isNarrow && <Sidebar store={store} />}
        </InlineSheet>
        <InlineSheet
          name='preview'
          label='Preview'
          closeLabel='Close the preview'
          side='bottom'
          isOpen={isPreviewShown}
          onClose={closePreview}
          className='@4xl:hidden'
          panelClassName='max-h-[85%] p-3'
        >
          {isNarrow && <Preview store={store} />}
        </InlineSheet>
        <LiveRegion message={cabinet.message} />
      </div>
      <MoveDialog store={store} />
    </div>
  );
}

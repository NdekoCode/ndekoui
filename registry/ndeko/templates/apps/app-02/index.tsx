'use client';

import { useRef } from 'react';

import { useIsNarrow } from '@/registry/ndeko/hooks/use-is-narrow';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/registry/ndeko/ui/alert-dialog';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { focusLater, hasCommand, isInside } from './dom';
import { Editor } from './editor';
import { Folders } from './folders';
import { deleteDoomed, step } from './model';
import { NoteList, writeNote } from './note-list';
import { useStore, type Store } from './store';

const SHEETS_BELOW_REM = 56;

const ROOT =
  'bg-background text-foreground @container h-dvh min-h-[40rem] w-full outline-none';

const LIST =
  'bg-foreground/[0.015] min-h-0 w-full shrink-0 @4xl:flex @4xl:w-72';

const READER =
  'bg-card min-h-0 min-w-0 flex-1 flex-col @4xl:flex @4xl:shadow-[-1px_0_0_var(--border)]';

function shownWhen(isShown: boolean) {
  if (isShown) {
    return 'flex';
  }
  return 'hidden';
}

function writeOutsideTrash(store: Store) {
  if (store.notebook.view.kind !== 'trash') {
    writeNote(store);
  }
}

const SHORTCUTS = new Map<string, (store: Store) => void>([
  ['n', writeOutsideTrash],
  ['j', ({ act }) => act((notebook) => step(notebook, 1))],
  ['k', ({ act }) => act((notebook) => step(notebook, -1))],
  ['/', () => focusLater('[data-note-search]')],
]);

function DoomDialog({ store }: { store: Store }) {
  const { notebook, act } = store;
  const { doomed } = notebook;
  const isTrash = doomed?.kind === 'trash';

  function changeOpen(isOpen: boolean) {
    if (!isOpen) {
      act((current) => ({ ...current, doomed: null }));
    }
  }

  return (
    <AlertDialog open={doomed !== null} onOpenChange={changeOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isTrash && 'Empty the trash?'}
            {!isTrash && 'Delete this note for good?'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            This cannot be undone. Restore a note first if you may need it
            again.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            onClick={() => act(deleteDoomed)}
          >
            {isTrash && 'Empty trash'}
            {!isTrash && 'Delete note'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function App02() {
  const rootRef = useRef<HTMLDivElement>(null);
  const isNarrow = useIsNarrow(rootRef, SHEETS_BELOW_REM);
  const store = useStore();
  const { notebook, act } = store;
  const { isReading } = notebook;
  const isNavShown = isNarrow && notebook.isNavOpen;

  function press(event: React.KeyboardEvent) {
    const isIgnored = hasCommand(event) || !isInside(event);
    if (isIgnored) {
      return;
    }
    const shortcut = SHORTCUTS.get(event.key);
    if (shortcut) {
      shortcut(store);
      event.preventDefault();
    }
  }

  function openNav() {
    act((current) => ({ ...current, isNavOpen: true }));
    focusLater('[data-sheet-close="folders"]');
  }

  function closeNav() {
    act((current) => ({ ...current, isNavOpen: false }));
    focusLater('[data-sheet-open="folders"]');
  }

  return (
    <div ref={rootRef} className={ROOT} tabIndex={-1} onKeyDown={press}>
      <div className='relative flex h-full overflow-hidden'>
        <div inert={isNavShown} className='flex min-w-0 flex-1'>
          <aside
            aria-label='Folders and tags'
            className='bg-sidebar hidden w-52 shrink-0 p-3 @4xl:flex'
          >
            <Folders store={store} />
          </aside>
          <section
            aria-label='Notes'
            className={cn(LIST, shownWhen(!isReading))}
          >
            <NoteList store={store} onOpenNav={openNav} />
          </section>
          <main className={cn(READER, shownWhen(isReading))}>
            <Editor store={store} />
          </main>
        </div>
        <InlineSheet
          name='folders'
          label='Folders and tags'
          closeLabel='Close folders and tags'
          side='start'
          isOpen={isNavShown}
          className='@4xl:hidden'
          panelClassName='bg-sidebar gap-1 p-3'
          onClose={closeNav}
        >
          {isNarrow && <Folders store={store} />}
        </InlineSheet>
        <LiveRegion message={notebook.message} />
      </div>
      <DoomDialog store={store} />
    </div>
  );
}

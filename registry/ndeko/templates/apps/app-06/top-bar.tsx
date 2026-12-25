import {
  LayersIcon,
  RedoIcon,
  SlidersIcon,
  UndoIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';

import { focusLater } from './dom';
import { redo, undo } from './model';
import type { Store } from './store';

export function TopBar({ store }: { store: Store }) {
  const { studio, act } = store;

  function openLayers() {
    act((studio) => ({ ...studio, areLayersOpen: true }));
    focusLater('[data-sheet-close="layers"]');
  }

  function openPanel() {
    act((studio) => ({ ...studio, isPanelOpen: true }));
    focusLater('[data-sheet-close="properties"]');
  }

  return (
    <header className='bg-sidebar flex h-12 shrink-0 items-center gap-1 px-2 @5xl:px-3'>
      <Button
        variant='ghost'
        size='icon-sm'
        className='@5xl:hidden'
        aria-label='Open the layers'
        data-sheet-open='layers'
        onClick={openLayers}
      >
        <LayersIcon />
      </Button>
      <h1 className='min-w-0 flex-1 truncate px-1.5 text-sm font-semibold'>
        Valley walk poster
      </h1>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Undo'
        disabled={studio.past.length === 0}
        onClick={() => act(undo)}
      >
        <UndoIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Redo'
        disabled={studio.future.length === 0}
        onClick={() => act(redo)}
      >
        <RedoIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        className='@5xl:hidden'
        aria-label='Edit the selection'
        data-sheet-open='properties'
        onClick={openPanel}
      >
        <SlidersIcon />
      </Button>
    </header>
  );
}

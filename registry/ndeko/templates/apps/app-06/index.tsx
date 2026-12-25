'use client';

import { useRef } from 'react';

import { useIsNarrow } from '@/registry/ndeko/hooks/use-is-narrow';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { Canvas } from './canvas';
import { focusLater, hasCommand, isInside } from './dom';
import { Layers } from './layers';
import {
  deleteSelected,
  duplicate,
  redo,
  restack,
  selectAll,
  undo,
  zoomBy,
  type Studio,
  type Tool,
} from './model';
import { Properties } from './properties';
import { useStore } from './store';
import { ToolDock } from './tool-dock';
import { TopBar } from './top-bar';

const SHEETS_BELOW_REM = 64;

const ROOT =
  'bg-background text-foreground @container h-dvh min-h-[40rem] w-full outline-none';

type Change = (studio: Studio) => Studio;

type Shortcuts = Record<string, Change | undefined>;

function pickTool(tool: Tool): Change {
  return (studio) => ({ ...studio, tool });
}

const zoomIn: Change = (studio) => zoomBy(studio, true);

const COMMANDS: Shortcuts = { z: undo, d: duplicate, a: selectAll };

const SHIFT_COMMANDS: Shortcuts = { z: redo, Z: redo };

const SHORTCUTS: Shortcuts = {
  v: pickTool('select'),
  r: pickTool('rectangle'),
  o: pickTool('ellipse'),
  g: pickTool('triangle'),
  t: pickTool('text'),
  '+': zoomIn,
  '=': zoomIn,
  '-': (studio) => zoomBy(studio, false),
  '0': (studio) => ({ ...studio, isFitted: true }),
  ']': (studio) => restack(studio, true),
  '[': (studio) => restack(studio, false),
  Delete: deleteSelected,
  Backspace: deleteSelected,
};

function shortcutOf(event: React.KeyboardEvent) {
  if (!hasCommand(event)) {
    return SHORTCUTS[event.key];
  }
  if (event.shiftKey) {
    return SHIFT_COMMANDS[event.key];
  }
  return COMMANDS[event.key];
}

export default function App06() {
  const rootRef = useRef<HTMLDivElement>(null);
  const isNarrow = useIsNarrow(rootRef, SHEETS_BELOW_REM);
  const store = useStore();
  const { studio, act } = store;
  const areLayersShown = isNarrow && studio.areLayersOpen;
  const isPanelShown = isNarrow && studio.isPanelOpen;
  const isCovered = areLayersShown || isPanelShown;

  function press(event: React.KeyboardEvent) {
    if (!isInside(event)) {
      return;
    }
    const shortcut = shortcutOf(event);
    if (shortcut) {
      act(shortcut);
      event.preventDefault();
    }
  }

  function closeLayers() {
    act((studio) => ({ ...studio, areLayersOpen: false }));
    focusLater('[data-sheet-open="layers"]');
  }

  function closePanel() {
    act((studio) => ({ ...studio, isPanelOpen: false }));
    focusLater('[data-sheet-open="properties"]');
  }

  return (
    <div ref={rootRef} className={ROOT} tabIndex={-1} onKeyDown={press}>
      <div className='relative flex h-full overflow-hidden'>
        <div inert={isCovered} className='flex min-w-0 flex-1 flex-col'>
          <TopBar store={store} />
          <div className='flex min-h-0 flex-1'>
            <aside
              aria-label='Layers'
              className='bg-sidebar flex w-56 shrink-0 p-2 @max-5xl:hidden'
            >
              <Layers store={store} />
            </aside>
            <main className='bg-foreground/[0.04] relative flex min-w-0 flex-1 flex-col'>
              <Canvas store={store} />
              <ToolDock store={store} />
            </main>
            <aside
              aria-label='Properties'
              className='bg-sidebar flex w-60 shrink-0 p-2 @max-5xl:hidden'
            >
              <Properties store={store} />
            </aside>
          </div>
        </div>
        <InlineSheet
          name='layers'
          label='Layers'
          closeLabel='Close the layers'
          side='start'
          isOpen={areLayersShown}
          className='@5xl:hidden'
          panelClassName='bg-sidebar gap-1 p-2'
          onClose={closeLayers}
        >
          {isNarrow && <Layers store={store} />}
        </InlineSheet>
        <InlineSheet
          name='properties'
          label='Properties'
          closeLabel='Close the properties'
          side='bottom'
          isOpen={isPanelShown}
          className='@5xl:hidden'
          panelClassName='max-h-[70%] p-3'
          onClose={closePanel}
        >
          {isNarrow && <Properties store={store} />}
        </InlineSheet>
        <LiveRegion message={studio.message} />
      </div>
    </div>
  );
}

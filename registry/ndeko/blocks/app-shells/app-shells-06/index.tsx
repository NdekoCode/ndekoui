'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { SendIcon, UndoIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/registry/ndeko/ui/sidebar';

import { Inspector } from './inspector';
import { LayersSidebar } from './layers';
import {
  canUndo,
  FIRST_EDITOR,
  screenOf,
  undo,
  type EditorProps,
} from './model';
import { Stage } from './stage';

function StageBar({ editor, setEditor }: EditorProps) {
  const { name } = screenOf(editor);

  return (
    <div className='flex h-12 shrink-0 items-center gap-1 px-3'>
      <Button
        variant='ghost'
        size='sm'
        disabled={!canUndo(editor)}
        onClick={() => setEditor(undo)}
      >
        <UndoIcon />
        Undo
      </Button>
      <Button
        size='sm'
        onClick={() =>
          toast.success('Sent to 4 screens', { description: name })
        }
        className='ml-auto'
      >
        <SendIcon />
        Send to screens
      </Button>
      <SidebarTrigger side='right' label='Toggle the inspector' />
    </div>
  );
}

export default function AppShells06() {
  const [editor, setEditor] = useState(FIRST_EDITOR);
  const { name } = screenOf(editor);

  return (
    <div className='bg-background text-foreground h-dvh w-full overflow-hidden'>
      <SidebarProvider className='h-full'>
        <LayersSidebar editor={editor} setEditor={setEditor} />
        <SidebarInset>
          <header className='flex h-12 shrink-0 items-center gap-2 px-3'>
            <SidebarTrigger label='Toggle screens and layers' />
            <h1 className='min-w-0 truncate text-sm font-semibold'>{name}</h1>
          </header>
          <SidebarProvider shortcut={false} className='min-h-0 flex-1'>
            <SidebarInset className='bg-foreground/[0.03]'>
              <StageBar editor={editor} setEditor={setEditor} />
              <main className='flex min-h-0 flex-1 items-center overflow-y-auto p-4 sm:p-8'>
                <Stage editor={editor} setEditor={setEditor} />
              </main>
            </SidebarInset>
            <Inspector editor={editor} setEditor={setEditor} />
          </SidebarProvider>
        </SidebarInset>
      </SidebarProvider>
      <LiveRegion message={editor.spoken} />
    </div>
  );
}

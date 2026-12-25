'use client';

import { DiceIcon, SlidersIcon } from '@/registry/ndeko/lib/icons';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import {
  cancel,
  changePrompt,
  generate,
  isRunning,
  takeIdea,
  type StudioProps,
} from './model';

function isSendKey(event: React.KeyboardEvent<HTMLTextAreaElement>) {
  const isPlainEnter = event.key === 'Enter' && !event.shiftKey;
  return isPlainEnter && !event.nativeEvent.isComposing;
}

export function PromptBar({ studio, setStudio }: StudioProps) {
  const isDrawing = isRunning(studio);
  const hasError = studio.promptError !== null;

  function changeText(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const text = event.target.value;
    setStudio((current) => changePrompt(current, text));
  }

  function sendOnEnter(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!isSendKey(event)) {
      return;
    }
    event.preventDefault();
    setStudio(generate);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setStudio(generate);
  }

  function openSettings() {
    setStudio((current) => ({ ...current, isSettingsOpen: true }));
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className='surface-raised mx-auto flex w-full max-w-2xl flex-col gap-1 rounded-2xl p-2'
    >
      <div>
        <Textarea
          value={studio.prompt}
          rows={2}
          aria-label='Describe the picture'
          aria-invalid={hasError}
          placeholder='Describe the picture'
          onChange={changeText}
          onKeyDown={sendOnEnter}
          className='min-h-14 resize-none border-0 bg-transparent px-2 py-1.5 shadow-none ring-0 focus-visible:ring-0 dark:bg-transparent'
        />
      </div>
      <div className='px-2'>
        <ErrorPresence error={studio.promptError} />
      </div>
      <div className='flex items-center gap-1'>
        <Button
          variant='ghost'
          size='icon'
          aria-label='Settings'
          onClick={openSettings}
          className='@4xl:hidden'
        >
          <SlidersIcon />
        </Button>
        <Button
          variant='ghost'
          size='icon'
          aria-label='Fill in an idea'
          onClick={() => setStudio(takeIdea)}
        >
          <DiceIcon />
        </Button>
        <span className='text-muted-foreground min-w-0 flex-1 truncate px-1 text-xs tabular-nums'>
          {studio.count} of {studio.credits} credits
        </span>
        {isDrawing && (
          <Button variant='outline' onClick={() => setStudio(cancel)}>
            Cancel
          </Button>
        )}
        {!isDrawing && <Button type='submit'>Draw</Button>}
      </div>
    </form>
  );
}

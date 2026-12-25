'use client';

import { useState } from 'react';

import { SendIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { EmojiPicker, usePickerMemory } from './_parts/picker';

const FRAME = 'surface-raised w-76 max-w-full overflow-hidden rounded-xl';

const COMPOSER =
  'bg-card hairline-ring ring-border flex items-center gap-2 rounded-xl py-1.5 pr-1.5 pl-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const FIELD =
  'placeholder:text-muted-foreground/75 min-w-0 flex-1 bg-transparent text-base outline-none md:text-[13px]';

const SENT =
  'bg-primary/10 text-foreground ml-auto w-fit max-w-full rounded-xl px-3 py-2 text-[13px] wrap-break-word transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-1 starting:opacity-0';

export default function EmojiPicker01() {
  const memory = usePickerMemory();
  const [text, setText] = useState('The oven is fixed ');
  const [sent, setSent] = useState('');
  const isBlank = text.trim() === '';

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (isBlank) {
      return;
    }
    setSent(text);
    setText('');
  }

  return (
    <section
      aria-label='Message with emoji'
      className='flex w-full max-w-76 flex-col gap-3'
    >
      <div role='status' className='min-h-9'>
        {sent && <p className={SENT}>{sent}</p>}
      </div>
      <div className={cn(FRAME, 'w-full')}>
        <EmojiPicker
          memory={memory}
          onPick={(glyph) => setText((current) => `${current}${glyph}`)}
        />
      </div>
      <form className={COMPOSER} onSubmit={submit}>
        <input
          type='text'
          aria-label='Message'
          placeholder='Write a message'
          className={FIELD}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Button
          type='submit'
          size='icon-sm'
          aria-label='Send the message'
          disabled={isBlank}
        >
          <SendIcon />
        </Button>
      </form>
    </section>
  );
}

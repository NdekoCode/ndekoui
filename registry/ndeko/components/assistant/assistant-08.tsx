'use client';

import { useId, useState } from 'react';

import {
  CheckIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UndoIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { Label } from '@/registry/ndeko/ui/label';
import { focusOn } from '@/registry/ndeko/ui/page-moves';
import { Switch } from '@/registry/ndeko/ui/switch';

import { ENTER, HINT, PanelCard, WELL, focusOnMount } from './_parts/panel';

type Memory = {
  id: number;
  text: string;
  origin: string;
};

const START: Memory[] = [
  { id: 0, text: 'Prefers short replies', origin: 'You said it on 3 June' },
  {
    id: 1,
    text: 'Works from Bergen, Monday to Thursday',
    origin: 'From your calendar, 28 May',
  },
  { id: 2, text: 'Eats no nuts', origin: 'You said it on 12 May' },
  {
    id: 3,
    text: 'Writes to clients in English',
    origin: 'Noticed in 14 emails',
  },
  {
    id: 4,
    text: 'Visits the workshop this Friday',
    origin: 'Forgotten after Friday',
  },
];

type Forgotten = {
  place: number;
  memory: Memory;
};

function nextIdOf(memories: Memory[]) {
  const ids = memories.map((memory) => memory.id);
  const lastStartId = START.length - 1;
  return Math.max(lastStartId, ...ids) + 1;
}

function statusOf(count: number, isOn: boolean) {
  const things = countOf(count, 'thing');
  if (!isOn) {
    return `Paused. ${things} kept, none used`;
  }
  return `${things} remembered`;
}

export default function Assistant08() {
  const [memories, setMemories] = useState(START);
  const [isOn, setIsOn] = useState(true);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const [added, setAdded] = useState('');
  const [forgotten, setForgotten] = useState<Forgotten | null>(null);
  const baseId = useId();
  const undoId = `${baseId}-undo`;

  function editIdOf(id: number) {
    return `${baseId}-edit-${id}`;
  }

  function startEdit(memory: Memory) {
    setDraft(memory.text);
    setEditing(memory.id);
  }

  function stopEdit(id: number) {
    setEditing(null);
    focusOn(editIdOf(id));
  }

  function save(event: React.FormEvent, place: number) {
    event.preventDefault();
    const text = draft.trim();
    const { id } = memories[place];
    if (text !== '') {
      const rewritten = { id, text, origin: 'Edited by you, just now' };
      setMemories(memories.with(place, rewritten));
    }
    stopEdit(id);
  }

  function forget(place: number) {
    setForgotten({ place, memory: memories[place] });
    setMemories(memories.toSpliced(place, 1));
    setEditing(null);
    focusOn(undoId);
  }

  function bringBack() {
    if (!forgotten) {
      return;
    }
    const id = nextIdOf(memories);
    const memory = { ...forgotten.memory, id };
    setMemories(memories.toSpliced(forgotten.place, 0, memory));
    setForgotten(null);
    focusOn(editIdOf(id));
  }

  function add(event: React.FormEvent) {
    event.preventDefault();
    const text = added.trim();
    if (text === '') {
      return;
    }
    const id = nextIdOf(memories);
    const memory = { id, text, origin: 'Added by you, just now' };
    setMemories([memory, ...memories]);
    setAdded('');
  }

  return (
    <PanelCard
      className='max-w-lg'
      title='What the assistant remembers'
      hint='Used in every new chat. Correct it or make it forget.'
      note='Example entries.'
      action={
        <Label className='font-normal'>
          Use memory
          <Switch checked={isOn} onCheckedChange={setIsOn} />
        </Label>
      }
    >
      <form className='flex gap-1.5' onSubmit={add}>
        <Input
          value={added}
          aria-label='Something to remember'
          placeholder='Something to remember'
          onValueChange={setAdded}
        />
        <Button type='submit' variant='outline'>
          <PlusIcon />
          Remember
        </Button>
      </form>
      {memories.length === 0 && (
        <p className='text-muted-foreground py-8 text-center text-[13px]'>
          Nothing is remembered. New chats start from zero.
        </p>
      )}
      <ul
        className={cn(
          'flex flex-col gap-1.5 transition-opacity duration-200',
          !isOn && 'opacity-55'
        )}
      >
        {memories.map((memory, place) => {
          const isEditing = memory.id === editing;
          return (
            <li
              key={memory.id}
              className={cn(
                WELL,
                ENTER,
                'flex min-h-14 items-center gap-1 py-2 ps-3 pe-2'
              )}
            >
              {isEditing && (
                <form
                  className='flex min-w-0 flex-1 items-center gap-1'
                  onSubmit={(event) => save(event, place)}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      stopEdit(memory.id);
                    }
                  }}
                >
                  <Input
                    ref={focusOnMount}
                    value={draft}
                    className='bg-card'
                    aria-label='Edit this memory'
                    onValueChange={setDraft}
                  />
                  <Button
                    type='submit'
                    size='icon-sm'
                    variant='ghost'
                    aria-label='Save'
                  >
                    <CheckIcon />
                  </Button>
                  <Button
                    size='icon-sm'
                    variant='ghost'
                    aria-label='Cancel the edit'
                    onClick={() => stopEdit(memory.id)}
                  >
                    <XIcon />
                  </Button>
                </form>
              )}
              {!isEditing && (
                <>
                  <div className='min-w-0 flex-1'>
                    <p className='text-[13px] break-words'>{memory.text}</p>
                    <p className={HINT}>{memory.origin}</p>
                  </div>
                  <Button
                    size='icon-sm'
                    variant='ghost'
                    id={editIdOf(memory.id)}
                    aria-label={`Edit: ${memory.text}`}
                    onClick={() => startEdit(memory)}
                  >
                    <PencilIcon />
                  </Button>
                  <Button
                    size='icon-sm'
                    variant='ghost'
                    aria-label={`Forget: ${memory.text}`}
                    onClick={() => forget(place)}
                  >
                    <Trash2Icon />
                  </Button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <div className='flex min-h-8 items-center justify-between gap-2'>
        <span aria-live='polite' className={HINT}>
          {statusOf(memories.length, isOn)}
        </span>
        {forgotten && (
          <Button
            size='sm'
            variant='ghost'
            className='min-w-0'
            id={undoId}
            aria-label={`Bring back: ${forgotten.memory.text}`}
            onClick={bringBack}
          >
            <UndoIcon />
            Bring back the last one
          </Button>
        )}
      </div>
    </PanelCard>
  );
}

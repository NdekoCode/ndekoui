'use client';

import { useState } from 'react';

import {
  ArrowDownIcon,
  ArrowUpIcon,
  PlusIcon,
  Trash2Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Switch } from '@/registry/ndeko/ui/switch';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { ENTER, HINT, PanelCard, WELL } from './_parts/panel';

const LETTERS_PER_TOKEN = 4;

const BLOCK = 'flex flex-col gap-2 p-3 transition-opacity duration-200';

type Block = {
  title: string;
  placeholder: string;
  text: string;
  isOn: boolean;
};

const KINDS: Block[] = [
  {
    title: 'Role',
    placeholder: 'Who is the assistant',
    text: 'You help visitors of the Harbour Museum plan their day.',
    isOn: true,
  },
  {
    title: 'Rules',
    placeholder: 'What it always or never does',
    text: 'Only use the opening hours given below. Never promise a seat on a guided tour.',
    isOn: true,
  },
  {
    title: 'Tone',
    placeholder: 'How it sounds',
    text: 'Friendly and brief. No jokes about the exhibits.',
    isOn: true,
  },
  {
    title: 'Format',
    placeholder: 'What the reply looks like',
    text: 'Two sentences at most, then one suggestion.',
    isOn: true,
  },
  {
    title: 'Example',
    placeholder: 'A question and the reply you want',
    text: 'Question: is there a cafe? Reply: Yes, on the ground floor, open until five.',
    isOn: true,
  },
];

function compiledOf(blocks: Block[]) {
  const included = blocks.filter(
    (block) => block.isOn && block.text.trim() !== ''
  );
  const parts = included.map(
    (block) => `# ${block.title}\n${block.text.trim()}`
  );
  return parts.join('\n\n');
}

function sizeLineOf(text: string) {
  const tokens = Math.ceil(text.length / LETTERS_PER_TOKEN);
  const label = countOf(tokens, 'token');
  return `About ${label}, sent with every message`;
}

export default function AiStudio13() {
  const [blocks, setBlocks] = useState(KINDS.slice(0, 4));
  const result = compiledOf(blocks);
  const last = blocks.length - 1;
  const usedTitles = blocks.map((block) => block.title);
  const missing = KINDS.filter((kind) => !usedTitles.includes(kind.title));

  function swap(index: number, target: number) {
    const moved = blocks.with(target, blocks[index]);
    setBlocks(moved.with(index, blocks[target]));
  }

  function edit(index: number, change: Partial<Block>) {
    setBlocks(blocks.with(index, { ...blocks[index], ...change }));
  }

  return (
    <PanelCard
      className='max-w-4xl'
      title='System prompt'
      hint='Build it from blocks, switch one off to see what it changes.'
    >
      <div className='grid gap-4 md:grid-cols-2'>
        <div className='flex flex-col gap-2'>
          {blocks.map((block, index) => (
            <div
              key={block.title}
              className={cn(WELL, ENTER, BLOCK, !block.isOn && 'opacity-60')}
            >
              <div className='flex items-center gap-1'>
                <span className='me-auto text-[13px] font-medium'>
                  {block.title}
                </span>
                <Button
                  size='icon-sm'
                  variant='ghost'
                  disabled={index === 0}
                  focusableWhenDisabled
                  aria-label={`Move ${block.title} up`}
                  onClick={() => swap(index, index - 1)}
                >
                  <ArrowUpIcon />
                </Button>
                <Button
                  size='icon-sm'
                  variant='ghost'
                  disabled={index === last}
                  focusableWhenDisabled
                  aria-label={`Move ${block.title} down`}
                  onClick={() => swap(index, index + 1)}
                >
                  <ArrowDownIcon />
                </Button>
                <Button
                  size='icon-sm'
                  variant='ghost'
                  aria-label={`Remove ${block.title}`}
                  onClick={() => setBlocks(blocks.toSpliced(index, 1))}
                >
                  <Trash2Icon />
                </Button>
                <Switch
                  className='ms-1'
                  checked={block.isOn}
                  aria-label={`Use ${block.title}`}
                  onCheckedChange={(isOn) => edit(index, { isOn })}
                />
              </div>
              <Textarea
                value={block.text}
                aria-label={block.title}
                placeholder={block.placeholder}
                className='bg-card min-h-14'
                onChange={(event) => edit(index, { text: event.target.value })}
              />
            </div>
          ))}
          <div className='flex flex-wrap gap-1.5'>
            {missing.map((kind) => (
              <Button
                key={kind.title}
                size='sm'
                variant='outline'
                onClick={() => setBlocks([...blocks, kind])}
              >
                <PlusIcon />
                Add {kind.title}
              </Button>
            ))}
          </div>
        </div>
        <div className='flex min-w-0 flex-col gap-2 md:sticky md:top-4 md:self-start'>
          <div className='flex items-center justify-between gap-2'>
            <span className='text-[13px] font-medium'>
              What the model reads
            </span>
            <CopyButton text={result} label='Copy the system prompt' />
          </div>
          <pre
            className={cn(
              WELL,
              'min-h-40 p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap'
            )}
          >
            {result}
            {result === '' && (
              <span className='text-muted-foreground'>
                Nothing is sent. Add a block or switch one on.
              </span>
            )}
          </pre>
          <p aria-live='polite' className={HINT}>
            {sizeLineOf(result)}
          </p>
        </div>
      </div>
    </PanelCard>
  );
}

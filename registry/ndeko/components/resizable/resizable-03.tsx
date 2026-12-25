'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import {
  ResizableGroup,
  ResizableHandle,
  ResizablePanel,
  usePanels,
} from '@/registry/ndeko/ui/resizable';
import { Textarea } from '@/registry/ndeko/ui/textarea';

const FRAME =
  'bg-background hairline-ring ring-border w-full min-w-0 max-w-3xl rounded-2xl p-1';

const SHEET =
  'bg-card hairline-ring ring-border h-80 overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const PASSAGE =
  'focus-visible:ring-ring/25 cursor-pointer rounded-lg px-2.5 py-2 text-left text-[13px] leading-relaxed transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const PANELS = [
  { size: 50, min: 30, collapsesTo: 0 },
  { size: 50, min: 30 },
];

const SOURCE_PANEL = 0;

type Passage = { source: string; draft: string; isApproved: boolean };

const FIRST_PASSAGES: readonly Passage[] = [
  {
    source: 'La navette quitte le quai toutes les vingt minutes.',
    draft: 'The shuttle leaves the pier every twenty minutes.',
    isApproved: true,
  },
  {
    source: "Gardez votre billet jusqu'à la sortie.",
    draft: 'Keep your ticket until the exit.',
    isApproved: false,
  },
  {
    source: 'En cas de vent fort, la terrasse est fermée.',
    draft: '',
    isApproved: false,
  },
];

function progressTextOf(passages: readonly Passage[]) {
  const approved = passages.filter((passage) => passage.isApproved);
  return `${approved.length} of ${passages.length} approved`;
}

function nextOpenOf(passages: readonly Passage[], from: number) {
  for (let step = 1; step <= passages.length; step += 1) {
    const index = (from + step) % passages.length;
    if (!passages[index].isApproved) {
      return index;
    }
  }
  return from;
}

function toneOf(isPicked: boolean) {
  if (isPicked) {
    return 'bg-primary/10';
  }
  return 'hover:bg-foreground/[0.03]';
}

function stateLabelOf({ draft, isApproved }: Passage) {
  if (isApproved) {
    return 'Approved';
  }
  if (!draft.trim()) {
    return 'To translate';
  }
  return 'To check';
}

function stateToneOf(isApproved: boolean) {
  if (isApproved) {
    return 'success';
  }
  return 'secondary';
}

function focusLabelOf(isCollapsed: boolean) {
  if (isCollapsed) {
    return 'Show the source';
  }
  return 'Hide the source';
}

function approveLabelOf(isApproved: boolean) {
  if (isApproved) {
    return 'Reopen';
  }
  return 'Approve and go on';
}

export default function Resizable03() {
  const layout = usePanels(PANELS);
  const [passages, setPassages] = useState(FIRST_PASSAGES);
  const [picked, setPicked] = useState(1);
  const current = passages[picked];
  const { draft, isApproved } = current;

  function write(next: string) {
    const passage = { ...current, draft: next, isApproved: false };
    setPassages(passages.with(picked, passage));
  }

  function approve() {
    const passage = { ...current, isApproved: !isApproved };
    const next = passages.with(picked, passage);
    setPassages(next);
    if (!isApproved) {
      setPicked(nextOpenOf(next, picked));
    }
  }

  return (
    <section aria-label='Translation' className={FRAME}>
      <div className={SHEET}>
        <ResizableGroup layout={layout}>
          <ResizablePanel index={0} className='overflow-y-auto'>
            <ol className='flex min-w-40 flex-col gap-1 p-2' lang='fr'>
              {passages.map(({ source }, index) => {
                const isPicked = index === picked;
                return (
                  <li key={source}>
                    <button
                      type='button'
                      aria-pressed={isPicked}
                      className={cn('w-full', PASSAGE, toneOf(isPicked))}
                      onClick={() => setPicked(index)}
                    >
                      {source}
                    </button>
                  </li>
                );
              })}
            </ol>
          </ResizablePanel>
          <ResizableHandle
            index={0}
            label='Width of the source text'
            withGrip
          />
          <ResizablePanel
            index={1}
            className='flex flex-col gap-3 overflow-y-auto p-3'
          >
            <div className='flex items-center justify-between gap-2'>
              <p className='text-muted-foreground text-xs tabular-nums'>
                {`Passage ${picked + 1}`}
              </p>
              <Badge variant={stateToneOf(isApproved)}>
                {stateLabelOf(current)}
              </Badge>
            </div>
            <Textarea
              className='min-h-28 flex-1 resize-none leading-relaxed'
              aria-label='English text'
              placeholder='Write the English text'
              value={draft}
              onChange={(event) => write(event.target.value)}
            />
            <Button disabled={!draft.trim()} onClick={approve}>
              {approveLabelOf(isApproved)}
            </Button>
          </ResizablePanel>
        </ResizableGroup>
      </div>
      <div className='flex flex-wrap items-center gap-2 px-3 py-1.5'>
        <p
          aria-live='polite'
          className='text-muted-foreground flex-1 text-xs tabular-nums'
        >
          {progressTextOf(passages)}
        </p>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => layout.toggle(SOURCE_PANEL)}
        >
          {focusLabelOf(layout.isCollapsed(SOURCE_PANEL))}
        </Button>
        <Button variant='ghost' size='sm' onClick={layout.reset}>
          Even columns
        </Button>
      </div>
    </section>
  );
}

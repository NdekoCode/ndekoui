'use client';

import { useState } from 'react';

import { PlayIcon, SquareIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { Controls, History } from './controls';
import {
  STARTING_PROMPTS,
  STARTING_SETTINGS,
  isCut,
  replyOf,
  type Prompt,
  type Run,
} from './data';
import { HINT, PICK, WELL, useSteps } from './panel';

const WORD_MS = 55;

const COLUMN =
  'bg-card hairline-ring ring-border flex min-w-0 flex-col gap-4 rounded-xl p-4';

const REPLY = 'text-[13px] leading-relaxed text-pretty';

function promptToneOf(isOpen: boolean) {
  if (isOpen) {
    return 'bg-primary/10 font-medium';
  }
  return 'hover:bg-foreground/5';
}

function currentMarkOf(isOpen: boolean) {
  if (isOpen) {
    return true;
  }
  return undefined;
}

function outputTitleOf(run: Run | undefined, isRunning: boolean) {
  if (isRunning) {
    return 'Writing';
  }
  if (run) {
    return `Output of run ${run.number}`;
  }
  return 'Output';
}

function endingOf(run: Run) {
  if (run.isStopped) {
    return 'You stopped this run.';
  }
  if (isCut(run)) {
    return 'Cut at the longest reply. Raise it to read the end.';
  }
  return 'The reply is complete.';
}

type OutputProps = {
  run: Run | undefined;
  liveText: string;
  isRunning: boolean;
};

function Output({ run, liveText, isRunning }: OutputProps) {
  if (isRunning) {
    return <p className={REPLY}>{liveText}</p>;
  }
  if (!run) {
    return <p className={HINT}>Run the prompt to read the reply here.</p>;
  }
  return (
    <>
      <p className={REPLY}>{run.text}</p>
      <p className={HINT}>{endingOf(run)}</p>
    </>
  );
}

export default function AiStudioBlock01() {
  const [prompts, setPrompts] = useState(STARTING_PROMPTS);
  const [openPrompt, setOpenPrompt] = useState(0);
  const [settings, setSettings] = useState(STARTING_SETTINGS);
  const [runs, setRuns] = useState<Run[]>([]);
  const [openRun, setOpenRun] = useState<number | null>(null);
  const [written, setWritten] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const prompt = prompts[openPrompt];
  const shownRun = runs.find((run) => run.number === openRun);
  const reply = replyOf(openPrompt, settings);
  const isBlank = prompt.input.trim() === '';

  function finish(count: number, isStopped: boolean) {
    const number = runs.length + 1;
    const run: Run = {
      number,
      prompt: openPrompt,
      settings,
      text: reply.slice(0, count).join(' '),
      isStopped,
    };
    setIsRunning(false);
    setRuns([...runs, run]);
    setOpenRun(number);
  }

  useSteps(isRunning, WORD_MS, () => {
    const next = written + 1;
    setWritten(next);
    if (next >= reply.length) {
      finish(next, false);
    }
  });

  function start() {
    setWritten(0);
    setOpenRun(null);
    setIsRunning(true);
  }

  function showRun(run: Run) {
    if (isRunning) {
      return;
    }
    setOpenPrompt(run.prompt);
    setSettings(run.settings);
    setOpenRun(run.number);
  }

  function showPrompt(place: number) {
    setOpenPrompt(place);
    setOpenRun(null);
  }

  function changePrompt(change: Partial<Prompt>) {
    setPrompts(prompts.with(openPrompt, { ...prompt, ...change }));
  }

  return (
    <div className='bg-background text-foreground @container min-h-dvh w-full'>
      <div className='mx-auto flex max-w-7xl flex-col gap-5 p-4 @3xl:p-6'>
        <header className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <h1 className='text-lg font-semibold'>Playground</h1>
            <p className='text-muted-foreground text-[13px]'>
              Write a prompt, run it, and go back to any earlier run.
            </p>
          </div>
          <p className={HINT}>Fictional models, simulated replies.</p>
        </header>
        <div className='grid gap-4 @4xl:grid-cols-[11rem_minmax(0,1fr)_16rem] @4xl:items-start'>
          <nav
            aria-label='Prompts'
            className='-mx-4 flex gap-1 overflow-x-auto px-4 @4xl:mx-0 @4xl:flex-col @4xl:px-0'
          >
            {prompts.map((entry, place) => {
              const isOpen = place === openPrompt;
              return (
                <button
                  key={entry.name}
                  type='button'
                  aria-current={currentMarkOf(isOpen)}
                  disabled={isRunning}
                  className={cn(
                    PICK,
                    'cursor-pointer px-2.5 py-2 text-[13px] whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60',
                    promptToneOf(isOpen)
                  )}
                  onClick={() => showPrompt(place)}
                >
                  {entry.name}
                </button>
              );
            })}
          </nav>
          <main className={COLUMN}>
            <div className='flex flex-col gap-1.5'>
              <span className='text-[13px] font-medium'>Instructions</span>
              <Textarea
                value={prompt.system}
                aria-label='Instructions'
                disabled={isRunning}
                onChange={(event) =>
                  changePrompt({ system: event.target.value })
                }
              />
            </div>
            <div className='flex flex-col gap-1.5'>
              <span className='text-[13px] font-medium'>Message</span>
              <Textarea
                value={prompt.input}
                aria-label='Message'
                className='min-h-24'
                disabled={isRunning}
                onChange={(event) =>
                  changePrompt({ input: event.target.value })
                }
              />
            </div>
            <div className='flex justify-end'>
              {isRunning && (
                <Button variant='outline' onClick={() => finish(written, true)}>
                  <SquareIcon />
                  Stop
                </Button>
              )}
              {!isRunning && (
                <Button disabled={isBlank} onClick={start}>
                  <PlayIcon />
                  Run prompt
                </Button>
              )}
            </div>
            <section
              aria-label='Output'
              className={cn(WELL, 'flex min-h-44 flex-col gap-2 p-4')}
            >
              <div className='flex min-h-7 items-center justify-between gap-2'>
                <h2 role='status' className='text-[13px] font-medium'>
                  {outputTitleOf(shownRun, isRunning)}
                </h2>
                {shownRun && (
                  <CopyButton text={shownRun.text} label='Copy the output' />
                )}
              </div>
              <Output
                run={shownRun}
                liveText={reply.slice(0, written).join(' ')}
                isRunning={isRunning}
              />
            </section>
          </main>
          <aside className='flex min-w-0 flex-col gap-4'>
            <div className={COLUMN}>
              <Controls
                settings={settings}
                isLocked={isRunning}
                onChange={setSettings}
              />
            </div>
            <div className={COLUMN}>
              <History runs={runs} open={openRun} onOpen={showRun} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

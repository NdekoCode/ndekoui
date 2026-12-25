'use client';

import { useEffect, useState } from 'react';

import {
  FileTextIcon,
  PlayIcon,
  TerminalIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import {
  ResizableGroup,
  ResizableHandle,
  ResizablePanel,
  usePanels,
} from '@/registry/ndeko/ui/resizable';

const FRAME =
  'bg-card hairline-ring ring-border h-[28rem] w-full min-w-0 max-w-4xl overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const FILE =
  'focus-visible:bg-foreground/[0.06] flex h-7 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-[13px] transition-colors duration-150 outline-none';

const STRIP =
  'bg-foreground/[0.02] flex h-9 shrink-0 items-center gap-2 px-3 text-xs';

const LINE_MS = 420;

const ACROSS = [
  { size: 26, min: 18, max: 40 },
  { size: 74, min: 50 },
];

const DOWN = [
  { size: 64, min: 30 },
  { size: 36, min: 20, max: 70, collapsesTo: 9 },
];

const OUTPUT_PANEL = 1;

const SOURCES = [
  {
    name: 'tides.rs',
    lines: [
      'pub struct Tide {',
      '    pub hour: u8,',
      '    pub height: f32,',
      '}',
      '',
      'pub fn highest(tides: &[Tide]) -> Option<&Tide> {',
      '    let heights = |a: &&Tide, b: &&Tide| {',
      '        a.height.total_cmp(&b.height)',
      '    };',
      '    tides.iter().max_by(heights)',
      '}',
    ],
  },
  {
    name: 'harbour.rs',
    lines: [
      'use crate::tides::{highest, Tide};',
      '',
      'pub fn can_leave(tides: &[Tide], draught: f32) -> bool {',
      '    let Some(top) = highest(tides) else {',
      '        return false;',
      '    };',
      '    top.height > draught + 0.5',
      '}',
    ],
  },
  {
    name: 'harbour_test.rs',
    lines: [
      '#[test]',
      'fn stays_in_at_low_water() {',
      '    let tides = [Tide { hour: 6, height: 1.1 }];',
      '    assert!(!can_leave(&tides, 1.4));',
      '}',
    ],
  },
];

const OUTPUT = [
  'Checking harbour',
  'running 3 tests',
  'test leaves_at_high_water ... ok',
  'test stays_in_at_low_water ... ok',
  'test no_tide_means_no_sailing ... ok',
];

function toneOf(isOn: boolean) {
  if (isOn) {
    return 'bg-foreground/[0.07]';
  }
  return 'hover:bg-foreground/[0.03] text-muted-foreground';
}

function stateOf(shown: number) {
  if (shown === 0) {
    return 'Not run yet';
  }
  if (shown < OUTPUT.length) {
    return 'Running';
  }
  return '3 tests passed';
}

function toggleLabelOf(isCollapsed: boolean) {
  if (isCollapsed) {
    return 'Open the output';
  }
  return 'Fold the output';
}

export default function Resizable02() {
  const across = usePanels(ACROSS);
  const down = usePanels(DOWN);
  const [file, setFile] = useState(0);
  const [shown, setShown] = useState(0);
  const isRunning = shown > 0 && shown < OUTPUT.length;
  const isFolded = down.isCollapsed(OUTPUT_PANEL);
  const source = SOURCES[file];

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setTimeout(() => setShown(shown + 1), LINE_MS);
    return () => clearTimeout(timer);
  }, [isRunning, shown]);

  function run() {
    if (isFolded) {
      down.toggle(OUTPUT_PANEL);
    }
    setShown(1);
  }

  return (
    <div className={FRAME}>
      <ResizableGroup layout={across}>
        <ResizablePanel index={0} className='overflow-y-auto'>
          <nav aria-label='Files' className='flex flex-col gap-0.5 p-2'>
            {SOURCES.map(({ name }, index) => {
              const isOn = index === file;
              return (
                <button
                  key={name}
                  type='button'
                  aria-current={isOn || undefined}
                  className={cn(FILE, toneOf(isOn))}
                  onClick={() => setFile(index)}
                >
                  <FileTextIcon className='size-3.5 shrink-0' />
                  <span className='min-w-0 truncate'>{name}</span>
                </button>
              );
            })}
          </nav>
        </ResizablePanel>
        <ResizableHandle index={0} label='Width of the files' />
        <ResizablePanel index={1}>
          <ResizableGroup layout={down} orientation='vertical'>
            <ResizablePanel index={0} className='flex flex-col'>
              <div className={STRIP}>
                <p className='min-w-0 flex-1 truncate font-medium'>
                  {source.name}
                </p>
                <Button size='sm' disabled={isRunning} onClick={run}>
                  <PlayIcon />
                  Run the tests
                </Button>
              </div>
              <div
                tabIndex={0}
                role='region'
                aria-label={source.name}
                className='min-h-0 flex-1 overflow-auto py-2 outline-none'
              >
                <ol className='w-max min-w-full font-mono text-xs leading-5'>
                  {source.lines.map((line, index) => (
                    <li key={`${source.name}-${index}`} className='flex pe-4'>
                      <span
                        aria-hidden='true'
                        className='text-muted-foreground/70 w-10 shrink-0 pe-3 text-right tabular-nums select-none'
                      >
                        {index + 1}
                      </span>
                      <code className='whitespace-pre'>{line}</code>
                    </li>
                  ))}
                </ol>
              </div>
            </ResizablePanel>
            <ResizableHandle index={0} label='Height of the output' withGrip />
            <ResizablePanel index={1} className='flex flex-col'>
              <div className={STRIP}>
                <TerminalIcon className='text-muted-foreground size-3.5' />
                <p aria-live='polite' className='min-w-0 flex-1 truncate'>
                  {stateOf(shown)}
                </p>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => down.toggle(OUTPUT_PANEL)}
                >
                  {toggleLabelOf(isFolded)}
                </Button>
              </div>
              <ul className='min-h-0 flex-1 overflow-auto px-3 py-2 font-mono text-xs leading-5'>
                {OUTPUT.slice(0, shown).map((line) => (
                  <li
                    key={line}
                    className='transition-opacity duration-150 starting:opacity-0'
                  >
                    {line}
                  </li>
                ))}
              </ul>
            </ResizablePanel>
          </ResizableGroup>
        </ResizablePanel>
      </ResizableGroup>
    </div>
  );
}

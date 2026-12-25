'use client';

import { useState } from 'react';

import { BotIcon, BrainIcon, PlugIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Switch } from '@/registry/ndeko/ui/switch';

import { BAR, CARD, FACT_NAME, FACT_VALUE, msTextOf } from './_parts/looks';

type Kind = 'agent' | 'model' | 'tool';

type Step = {
  name: string;
  kind: Kind;
  depth: number;
  time: number;
  tokens: number;
  hasFailed?: boolean;
  received: string;
  returned: string;
};

const STEPS: Step[] = [
  {
    name: 'Plan the week of deliveries',
    kind: 'agent',
    depth: 0,
    time: 18_400,
    tokens: 9_640,
    received: 'Plan next week for one van. Nobody waits after nine.',
    returned: 'Five routes, 41 stops, one customer moved to Tuesday.',
  },
  {
    name: 'Read the request',
    kind: 'model',
    depth: 1,
    time: 2_100,
    tokens: 1_180,
    received: 'The request and the list of tools.',
    returned: 'Look up the orders first, then the roads.',
  },
  {
    name: 'List the orders',
    kind: 'tool',
    depth: 1,
    time: 640,
    tokens: 0,
    received: '{ "from": "Monday", "to": "Friday" }',
    returned: '41 orders for 23 customers.',
  },
  {
    name: 'Draw the routes',
    kind: 'agent',
    depth: 1,
    time: 11_900,
    tokens: 6_320,
    received: '41 orders, one van, 60 loaves at most per trip.',
    returned: 'Five routes, the longest takes 96 minutes.',
  },
  {
    name: 'Measure the roads',
    kind: 'tool',
    depth: 2,
    time: 3_000,
    tokens: 0,
    hasFailed: true,
    received: '{ "stops": 41 }',
    returned: 'Too many stops in one call, the limit is 25.',
  },
  {
    name: 'Measure the roads in two halves',
    kind: 'tool',
    depth: 2,
    time: 2_600,
    tokens: 0,
    received: '{ "stops": 21 }, { "stops": 20 }',
    returned: '820 distances.',
  },
  {
    name: 'Order the stops',
    kind: 'model',
    depth: 2,
    time: 5_700,
    tokens: 6_320,
    received: '820 distances and the opening hours.',
    returned: 'Pinecrest School moves to Tuesday, the rest fits.',
  },
  {
    name: 'Write the summary',
    kind: 'model',
    depth: 1,
    time: 3_200,
    tokens: 2_140,
    received: 'Five routes and one change.',
    returned: 'Five routes, 41 stops, one customer moved to Tuesday.',
  },
];

const TOOL_STEPS = STEPS.filter((step) => step.kind === 'tool');

const FIRST_LIT = STEPS[4];

const ROW =
  'hover:bg-foreground/[0.04] focus-visible:ring-ring/40 aria-[current=true]:bg-foreground/[0.06] flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const ICON_BOX =
  'flex size-6 shrink-0 items-center justify-center rounded-md [&_svg]:size-3.5';

const TEXT_BOX =
  'bg-foreground/[0.04] rounded-lg p-3 text-[13px] text-pretty wrap-break-word';

const FAILED = 'bg-destructive/10 text-destructive-ink';

const KIND_ICON = {
  agent: <BotIcon />,
  model: <BrainIcon />,
  tool: <PlugIcon />,
};

const KIND_NAME = {
  agent: 'Agent',
  model: 'Model',
  tool: 'Tool',
};

const KIND_CLASS = {
  agent: 'bg-primary/12 text-primary-ink',
  model: 'bg-info/10 text-info-foreground',
  tool: 'bg-foreground/[0.06] text-muted-foreground',
};

const COUNT = new Intl.NumberFormat('en-US');

function iconClassOf(step: Step) {
  if (step.hasFailed) {
    return FAILED;
  }
  return KIND_CLASS[step.kind];
}

function visibleStepsOf(isToolsOnly: boolean) {
  if (isToolsOnly) {
    return TOOL_STEPS;
  }
  return STEPS;
}

function guidesOf(step: Step, isToolsOnly: boolean) {
  if (isToolsOnly) {
    return [];
  }
  return Array.from({ length: step.depth }, (_, guide) => guide);
}

function tokensTextOf(tokens: number) {
  if (tokens === 0) {
    return 'None';
  }
  return COUNT.format(tokens);
}

export default function Trace02() {
  const [lit, setLit] = useState(FIRST_LIT);
  const [isToolsOnly, setIsToolsOnly] = useState(false);

  return (
    <section aria-label='Agent run' className={cn(CARD, 'max-w-4xl')}>
      <header className={BAR}>
        <h3 className='text-sm font-medium'>Agent run</h3>
        <Badge variant='success'>Finished</Badge>
        <p className='text-muted-foreground text-xs tabular-nums'>
          18.40 s, 9,640 tokens, illustrative
        </p>
        <label className='ml-auto flex cursor-pointer items-center gap-2 text-xs'>
          Tools only
          <Switch checked={isToolsOnly} onCheckedChange={setIsToolsOnly} />
        </label>
      </header>
      <div className='grid md:min-h-96 md:grid-cols-[1fr_18rem]'>
        <ol aria-label='Steps' className='flex min-w-0 flex-col gap-px p-2'>
          {visibleStepsOf(isToolsOnly).map((step) => (
            <li key={step.name}>
              <button
                type='button'
                aria-current={step === lit || undefined}
                className={ROW}
                onClick={() => setLit(step)}
              >
                {guidesOf(step, isToolsOnly).map((guide) => (
                  <span
                    key={guide}
                    aria-hidden='true'
                    className='border-border ml-3 h-9 w-1.5 shrink-0 border-l'
                  />
                ))}
                <span
                  aria-hidden='true'
                  className={cn(ICON_BOX, iconClassOf(step))}
                >
                  {KIND_ICON[step.kind]}
                </span>
                <span className='min-w-0 flex-1 truncate'>{step.name}</span>
                {step.hasFailed && <Badge variant='destructive'>Failed</Badge>}
                <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
                  {msTextOf(step.time)}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <aside
          key={lit.name}
          aria-label='Step'
          className='hairline-t border-border md:hairline-l flex flex-col gap-4 p-4 transition-opacity duration-150 md:border-t-0 starting:opacity-0'
          aria-live='polite'
        >
          <div className='flex flex-col'>
            <p className='text-muted-foreground text-xs'>
              {KIND_NAME[lit.kind]}
            </p>
            <h4 className='text-sm font-medium text-balance'>{lit.name}</h4>
          </div>
          <dl className='grid grid-cols-2 gap-3'>
            <div>
              <dt className={FACT_NAME}>Time</dt>
              <dd className={FACT_VALUE}>{msTextOf(lit.time)}</dd>
            </div>
            <div>
              <dt className={FACT_NAME}>Tokens</dt>
              <dd className={FACT_VALUE}>{tokensTextOf(lit.tokens)}</dd>
            </div>
          </dl>
          <div className='flex flex-col gap-1.5'>
            <div className='flex h-6 items-center justify-between'>
              <p className={FACT_NAME}>Received</p>
              <CopyButton text={lit.received} label='Copy what it received' />
            </div>
            <p className={TEXT_BOX}>{lit.received}</p>
          </div>
          <div className='flex flex-col gap-1.5'>
            <p className={FACT_NAME}>Returned</p>
            <p className={cn(TEXT_BOX, lit.hasFailed && FAILED)}>
              {lit.returned}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}

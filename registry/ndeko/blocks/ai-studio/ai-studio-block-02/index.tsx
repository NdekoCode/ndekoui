'use client';

import { useState } from 'react';

import { ArrowRightIcon, ChevronDownIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments } from '@/registry/ndeko/ui/segments';

import {
  CHANGES,
  DATES,
  LAST_RUN,
  TOPICS,
  brokenIn,
  casesIn,
  failingIn,
  failingSince,
  fixedIn,
  passedIn,
  rateOf,
  type Case,
} from './data';
import { ENTER, HINT, Meter, PICK, PanelCard, WELL } from './panel';
import { Trend, percent } from './trend';

const TOPIC_SEGMENTS = [
  { value: 'all', label: 'All' },
  ...TOPICS.map((topic) => ({ value: topic, label: topic })),
];

function changeLineOf(run: number, topic: string) {
  if (run === 0) {
    return 'Nothing to compare yet';
  }
  const difference = rateOf(run, topic) - rateOf(run - 1, topic);
  const points = Math.abs(difference);
  if (points < 0.5) {
    return 'Same as the run before';
  }
  if (difference > 0) {
    return `${points.toFixed(0)} points above the run before`;
  }
  return `${points.toFixed(0)} points below the run before`;
}

function passedLineOf(run: number, topic: string) {
  const passed = passedIn(run, topic).length;
  const total = casesIn(topic).length;
  return `${passed} of ${total} cases passed`;
}

function caseNamesOf(cases: Case[]) {
  if (cases.length === 0) {
    return 'None';
  }
  return cases.map((entry) => entry.ask).join(', ');
}

function failingLineOf(count: number) {
  if (count === 0) {
    return 'Every case passes in this run.';
  }
  return `${countOf(count, 'case')} to look at`;
}

function sinceLineOf(entry: Case, run: number) {
  const since = failingSince(entry, run);
  if (since === run) {
    return 'New in this run';
  }
  return `Fails since run ${since + 1}`;
}

type FailingCaseProps = {
  entry: Case;
  run: number;
  isOpen: boolean;
  onToggle: () => void;
};

function FailingCase({ entry, run, isOpen, onToggle }: FailingCaseProps) {
  return (
    <li className={cn(WELL, ENTER)}>
      <button
        type='button'
        aria-expanded={isOpen}
        className={cn(
          PICK,
          'flex w-full cursor-pointer items-center gap-3 px-3 py-2.5'
        )}
        onClick={onToggle}
      >
        <span className='min-w-0 flex-1'>
          <span className='block text-[13px] font-medium'>{entry.ask}</span>
          <span className={cn(HINT, 'block')}>
            {`${entry.topic}. ${sinceLineOf(entry, run)}`}
          </span>
        </span>
        <ChevronDownIcon
          className={cn(
            'text-muted-foreground size-4 transition-transform duration-150',
            isOpen && 'rotate-180'
          )}
        />
      </button>
      {isOpen && (
        <dl
          className={cn(
            ENTER,
            'grid gap-3 px-3 pb-3 text-[13px] @2xl:grid-cols-2'
          )}
        >
          <div>
            <dt className={HINT}>Expected</dt>
            <dd>{entry.expected}</dd>
          </div>
          <div>
            <dt className={HINT}>Got</dt>
            <dd>{entry.got}</dd>
          </div>
        </dl>
      )}
    </li>
  );
}

export default function AiStudioBlock02() {
  const [topic, setTopic] = useState('all');
  const [run, setRun] = useState(LAST_RUN);
  const [openCase, setOpenCase] = useState<string | null>(null);
  const failing = failingIn(run, topic);

  function toggleCase(ask: string) {
    if (openCase === ask) {
      setOpenCase(null);
      return;
    }
    setOpenCase(ask);
  }

  return (
    <div className='bg-background text-foreground @container min-h-dvh w-full'>
      <div className='mx-auto flex max-w-6xl flex-col gap-5 p-4 @3xl:p-6'>
        <header className='flex flex-wrap items-end justify-between gap-3'>
          <div>
            <h1 className='text-lg font-semibold'>
              Shop assistant, evaluation
            </h1>
            <p className='text-muted-foreground text-[13px]'>
              Twelve questions, asked again after each change.
            </p>
          </div>
          <Segments
            value={topic}
            segments={TOPIC_SEGMENTS}
            label='Topic'
            onValueChange={setTopic}
          />
        </header>
        <div className='grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_20rem] @4xl:items-start'>
          <PanelCard
            title='Cases passed, run after run'
            hint='Choose a run to read it.'
          >
            <Trend topic={topic} open={run} onOpen={setRun} />
          </PanelCard>
          <PanelCard
            title={`Run ${run + 1}, ${DATES[run]}`}
            hint={CHANGES[run]}
          >
            <div aria-live='polite'>
              <p className='text-3xl font-semibold tabular-nums'>
                {percent(rateOf(run, topic))}
              </p>
              <p className={HINT}>{changeLineOf(run, topic)}</p>
            </div>
            <div className='flex flex-col gap-1.5'>
              <Meter value={rateOf(run, topic)} label='Cases passed' />
              <p className={cn(HINT, 'tabular-nums')}>
                {passedLineOf(run, topic)}
              </p>
            </div>
            <dl className='flex flex-col gap-3 text-[13px]'>
              <div>
                <dt className='mb-1'>
                  <Badge variant='success'>Fixed</Badge>
                </dt>
                <dd className='text-pretty'>
                  {caseNamesOf(fixedIn(run, topic))}
                </dd>
              </div>
              <div>
                <dt className='mb-1'>
                  <Badge variant='destructive'>Broken</Badge>
                </dt>
                <dd className='text-pretty'>
                  {caseNamesOf(brokenIn(run, topic))}
                </dd>
              </div>
            </dl>
            {run !== LAST_RUN && (
              <Button
                size='sm'
                variant='outline'
                className='self-start'
                onClick={() => setRun(LAST_RUN)}
              >
                Go to the latest run
                <ArrowRightIcon />
              </Button>
            )}
          </PanelCard>
        </div>
        <PanelCard
          title='Failing cases'
          hint={failingLineOf(failing.length)}
          note='Illustrative results for a fictional shop.'
        >
          <ul className='flex flex-col gap-1.5'>
            {failing.map((entry) => (
              <FailingCase
                key={entry.ask}
                entry={entry}
                run={run}
                isOpen={openCase === entry.ask}
                onToggle={() => toggleCase(entry.ask)}
              />
            ))}
          </ul>
        </PanelCard>
      </div>
    </div>
  );
}

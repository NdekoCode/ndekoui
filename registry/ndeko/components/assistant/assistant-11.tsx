'use client';

import { useState } from 'react';

import {
  CalendarIcon,
  CheckIcon,
  MailIcon,
  RotateCcwIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { Bubble, Thinking } from './_parts/bubble';
import { ENTER, HINT, PanelCard, WELL, useDelay } from './_parts/panel';

const RUN_MS = 1_200;

type Tool = {
  name: string;
  icon: React.ReactNode;
  action: string;
  reads: string;
  changes: string;
  running: string;
  done: string;
  refused: string;
};

const TOOLS: Tool[] = [
  {
    name: 'Calendar',
    icon: <CalendarIcon />,
    action: 'Read your calendar for this week',
    reads: 'Titles and times, from Monday to Friday',
    changes: 'Nothing',
    running: 'Reading the calendar',
    done: 'You are free on Thursday from 12:30 to 15:00.',
    refused:
      'Then tell me a time that suits you, and I will write the message.',
  },
  {
    name: 'Email',
    icon: <MailIcon />,
    action: 'Send one email to jonas@berg.example',
    reads: "Jonas's address in your contacts",
    changes: 'One message leaves from your address',
    running: 'Sending the email',
    done: 'Sent. Jonas is invited on Thursday at 13:00.',
    refused:
      'Nothing was sent. The text stays here if you want to copy it: Thursday at 13:00, at the workshop?',
  },
];

type Permission = 'once' | 'always';

type Answer = Permission | 'asking' | 'running' | 'refused';

const START: Answer[] = ['asking', 'asking'];

function isSettled(answer: Answer) {
  return answer !== 'asking' && answer !== 'running';
}

function receiptOf(answer: Answer) {
  if (answer === 'always') {
    return 'allowed for this chat';
  }
  if (answer === 'refused') {
    return 'not allowed';
  }
  return 'allowed once';
}

function standingLineOf(hasStanding: boolean) {
  if (hasStanding) {
    return 'One permission stays open until this chat ends.';
  }
  return 'No permission stays open.';
}

function revoked(answer: Answer): Answer {
  if (answer === 'always') {
    return 'once';
  }
  return answer;
}

type AskProps = {
  tool: Tool;
  onAllow: (permission: Permission) => void;
  onRefuse: () => void;
};

function Ask({ tool, onAllow, onRefuse }: AskProps) {
  return (
    <div
      role='group'
      aria-label={`Permission for ${tool.name}`}
      className={cn(WELL, ENTER, 'flex flex-col gap-3 p-3.5 text-[13px]')}
    >
      <p className='flex items-center gap-2 font-medium [&_svg]:size-4'>
        {tool.icon}
        {tool.action}
      </p>
      <dl className='grid grid-cols-[4.5rem_minmax(0,1fr)] gap-y-1 text-xs'>
        <dt className='text-muted-foreground'>Reads</dt>
        <dd>{tool.reads}</dd>
        <dt className='text-muted-foreground'>Changes</dt>
        <dd>{tool.changes}</dd>
      </dl>
      <div className='flex flex-wrap gap-1.5'>
        <Button onClick={() => onAllow('once')}>Allow once</Button>
        <Button variant='outline' onClick={() => onAllow('always')}>
          Allow in this chat
        </Button>
        <Button variant='ghost' onClick={onRefuse}>
          Do not allow
        </Button>
      </div>
    </div>
  );
}

function Settled({ tool, answer }: { tool: Tool; answer: Answer }) {
  const isRefused = answer === 'refused';

  return (
    <>
      <p
        className={cn(
          HINT,
          ENTER,
          'flex items-center gap-1.5 [&_svg]:size-3.5'
        )}
      >
        {isRefused && <XIcon />}
        {!isRefused && <CheckIcon />}
        {tool.name}: {receiptOf(answer)}
      </p>
      <Bubble>
        {isRefused && tool.refused}
        {!isRefused && tool.done}
      </Bubble>
    </>
  );
}

export default function Assistant11() {
  const [answers, setAnswers] = useState(START);
  const [chosen, setChosen] = useState<Permission>('once');
  const running = answers.indexOf('running');
  const hasStanding = answers.includes('always');

  useDelay(running >= 0, RUN_MS, () => {
    setAnswers(answers.with(running, chosen));
  });

  function allow(index: number, permission: Permission) {
    setChosen(permission);
    setAnswers(answers.with(index, 'running'));
  }

  return (
    <PanelCard
      className='max-w-lg'
      title='Lunch with Jonas'
      hint='The assistant asks at the moment it needs something.'
      note='Simulated tools. Nothing is read or sent.'
      action={
        <Button size='sm' variant='ghost' onClick={() => setAnswers(START)}>
          <RotateCcwIcon />
          Start over
        </Button>
      }
    >
      <div aria-live='polite' className='flex flex-col gap-3'>
        <Bubble isMine>
          Find a moment for lunch with Jonas this week and invite him.
        </Bubble>
        {TOOLS.map((tool, index) => {
          const answer = answers[index];
          const earlier = answers.slice(0, index);
          if (!earlier.every(isSettled)) {
            return null;
          }
          return (
            <div key={tool.name} className='flex flex-col gap-3'>
              {answer === 'asking' && (
                <Ask
                  tool={tool}
                  onAllow={(permission) => allow(index, permission)}
                  onRefuse={() => setAnswers(answers.with(index, 'refused'))}
                />
              )}
              {answer === 'running' && <Thinking label={tool.running} />}
              {isSettled(answer) && <Settled tool={tool} answer={answer} />}
            </div>
          );
        })}
      </div>
      <div className='flex min-h-8 flex-wrap items-center justify-between gap-2'>
        <span className={HINT}>{standingLineOf(hasStanding)}</span>
        {hasStanding && (
          <Button
            size='sm'
            variant='outline'
            onClick={() => setAnswers(answers.map(revoked))}
          >
            Close it now
          </Button>
        )}
      </div>
    </PanelCard>
  );
}

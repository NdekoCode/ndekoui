'use client';

import { useState } from 'react';

import {
  MicIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  StopIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Label } from '@/registry/ndeko/ui/label';

import { Thinking } from './_parts/bubble';
import {
  ENTER,
  HINT,
  PanelCard,
  WELL,
  useDelay,
  useSteps,
} from './_parts/panel';

const TICK_MS = 250;

const WRITE_MS = 1_600;

const SECONDS_PER_TICK = 6;

const LAST_SECOND = 180;

const LINK =
  'text-primary focus-visible:ring-ring/40 cursor-pointer rounded-sm text-xs tabular-nums underline-offset-4 outline-none hover:underline focus-visible:ring-2';

const LINE =
  'grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-2 rounded-md px-2 py-1.5 text-[13px] transition-colors duration-200';

const LINES = [
  {
    at: 0,
    speaker: 'Ida',
    text: 'Let us settle the opening of the spring show.',
  },
  {
    at: 30,
    speaker: 'Jonas',
    text: 'The lights arrive on the ninth. I need one day to hang them.',
  },
  {
    at: 66,
    speaker: 'Mara',
    text: 'Then we open on the twelfth. I will send the invitations tomorrow.',
  },
  {
    at: 102,
    speaker: 'Ida',
    text: 'Good. Jonas, can you ask the printer for the wall labels?',
  },
  { at: 132, speaker: 'Jonas', text: 'Yes, by Friday.' },
  { at: 156, speaker: 'Ida', text: 'We leave the music for next week.' },
];

const ACTIONS = [
  { text: 'Send the invitations', owner: 'Mara, tomorrow', line: 2 },
  { text: 'Order the wall labels', owner: 'Jonas, by Friday', line: 4 },
  { text: 'Hang the lights', owner: 'Jonas, on the tenth', line: 1 },
];

const DECISION = 2;

const OPEN_POINT = 5;

type Phase = 'ready' | 'recording' | 'paused' | 'writing' | 'done';

const STATUSES: Record<Phase, string> = {
  ready: 'Ready to record',
  recording: 'Recording',
  paused: 'Paused',
  writing: 'Writing the notes',
  done: 'Notes are ready',
};

function clockOf(second: number) {
  const minutes = Math.floor(second / 60);
  const rest = String(second % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

function heardCountOf(second: number, phase: Phase) {
  if (phase === 'ready') {
    return 0;
  }
  return LINES.filter((line) => line.at <= second).length;
}

function dotClassOf(phase: Phase) {
  if (phase === 'recording') {
    return 'bg-destructive size-2 animate-pulse rounded-full';
  }
  return 'bg-foreground/30 size-2 rounded-full';
}

type SourceLinkProps = {
  line: number;
  onPick: (line: number) => void;
};

function SourceLink({ line, onPick }: SourceLinkProps) {
  const time = clockOf(LINES[line].at);

  return (
    <button
      type='button'
      className={LINK}
      aria-label={`Show the source at ${time}`}
      onClick={() => onPick(line)}
    >
      {time}
    </button>
  );
}

export default function Assistant03() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [second, setSecond] = useState(0);
  const [source, setSource] = useState<number | null>(null);
  const [doneTexts, setDoneTexts] = useState<string[]>([]);
  const heard = heardCountOf(second, phase);
  const actions = ACTIONS.filter((action) => action.line < heard);
  const finished = actions.filter((action) => doneTexts.includes(action.text));
  const isRecording = phase === 'recording';
  const isPaused = phase === 'paused';
  const isWriting = phase === 'writing';
  const isDone = phase === 'done';
  const hasNotes = isWriting || isDone;

  useSteps(isRecording, TICK_MS, () => {
    const next = second + SECONDS_PER_TICK;
    setSecond(next);
    if (next >= LAST_SECOND) {
      setPhase('writing');
    }
  });

  useDelay(isWriting, WRITE_MS, () => setPhase('done'));

  function restart() {
    setSecond(0);
    setSource(null);
    setDoneTexts([]);
    setPhase('ready');
  }

  function check(text: string, isChecked: boolean) {
    const others = doneTexts.filter((done) => done !== text);
    if (isChecked) {
      setDoneTexts([...others, text]);
      return;
    }
    setDoneTexts(others);
  }

  return (
    <PanelCard
      className='max-w-3xl'
      title='Spring show, weekly meeting'
      hint='Record, stop, and read the notes next to what was said.'
      note='Simulated recording, played faster than real time.'
    >
      <div className={cn(WELL, 'flex flex-wrap items-center gap-3 p-3')}>
        <span aria-hidden='true' className={dotClassOf(phase)} />
        <span role='status' className='text-[13px] font-medium'>
          {STATUSES[phase]}
        </span>
        <span className='text-muted-foreground text-[13px] tabular-nums'>
          {clockOf(second)}
        </span>
        <div className='ms-auto flex gap-1.5'>
          {phase === 'ready' && (
            <Button onClick={() => setPhase('recording')}>
              <MicIcon />
              Record
            </Button>
          )}
          {isRecording && (
            <Button variant='outline' onClick={() => setPhase('paused')}>
              <PauseIcon />
              Pause
            </Button>
          )}
          {isPaused && (
            <Button variant='outline' onClick={() => setPhase('recording')}>
              <PlayIcon />
              Resume
            </Button>
          )}
          {(isRecording || isPaused) && (
            <Button onClick={() => setPhase('writing')}>
              <StopIcon />
              Stop
            </Button>
          )}
          {isDone && (
            <Button size='sm' variant='ghost' onClick={restart}>
              <RotateCcwIcon />
              Record again
            </Button>
          )}
        </div>
      </div>
      <div className='grid gap-5 md:grid-cols-2'>
        <section
          aria-label='Transcript'
          className='flex min-h-56 flex-col gap-1'
        >
          <h4 className='px-2 text-[13px] font-medium'>Transcript</h4>
          {heard === 0 && (
            <p className={cn(HINT, 'px-2')}>
              The words appear here while you record.
            </p>
          )}
          {LINES.slice(0, heard).map((line, index) => (
            <div
              key={line.at}
              className={cn(ENTER, LINE, source === index && 'bg-primary/10')}
            >
              <span className='text-muted-foreground text-xs leading-5 tabular-nums'>
                {clockOf(line.at)}
              </span>
              <p className='text-pretty'>
                <span className='font-medium'>{line.speaker} </span>
                {line.text}
              </p>
            </div>
          ))}
        </section>
        <section
          aria-label='Notes'
          aria-live='polite'
          className='flex flex-col gap-3'
        >
          <h4 className='text-[13px] font-medium'>Notes</h4>
          {isWriting && <Thinking label='Reading the transcript' />}
          {!hasNotes && (
            <p className={HINT}>The notes are written when you stop.</p>
          )}
          {isDone && (
            <div className={cn(ENTER, 'flex flex-col gap-4 text-[13px]')}>
              {DECISION < heard && (
                <div className='flex flex-col gap-1'>
                  <span className={HINT}>Decided</span>
                  <p>
                    The show opens on the twelfth.{' '}
                    <SourceLink line={DECISION} onPick={setSource} />
                  </p>
                </div>
              )}
              <div className='flex flex-col gap-1.5'>
                <span className={HINT}>
                  {countOf(actions.length, 'action')}, {finished.length} done
                </span>
                {actions.length === 0 && (
                  <p>Nobody took an action in this part of the meeting.</p>
                )}
                {actions.map((action) => (
                  <div
                    key={action.text}
                    className={cn(WELL, 'flex items-start gap-2.5 px-3 py-2')}
                  >
                    <Label className='min-w-0 flex-1 items-start leading-normal font-normal'>
                      <Checkbox
                        className='mt-0.5'
                        checked={doneTexts.includes(action.text)}
                        onCheckedChange={(isChecked) =>
                          check(action.text, isChecked)
                        }
                      />
                      <span className='min-w-0'>
                        {action.text}
                        <span className='text-muted-foreground block text-xs'>
                          {action.owner}
                        </span>
                      </span>
                    </Label>
                    <SourceLink line={action.line} onPick={setSource} />
                  </div>
                ))}
              </div>
              {OPEN_POINT < heard && (
                <div className='flex flex-col gap-1'>
                  <span className={HINT}>Left open</span>
                  <p>
                    Music for the evening.{' '}
                    <SourceLink line={OPEN_POINT} onPick={setSource} />
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </PanelCard>
  );
}

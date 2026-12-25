'use client';

import { useId, useState } from 'react';

import { ChevronDownIcon, PencilIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Input } from '@/registry/ndeko/ui/input';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

import { HINT, PanelCard, focusOnMount } from './_parts/panel';

const TRIGGER =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.05] data-popup-open:bg-foreground/[0.05] -mx-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-start text-[13px] wrap-anywhere font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-3 [&_svg]:text-muted-foreground';

const LINE =
  'grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 rounded-lg px-2 py-2.5 transition-colors duration-200';

const LINES = [
  {
    speaker: 0,
    at: '0:04',
    confidence: 97,
    text: 'Thanks for coming. I want to leave with one date for the spring opening.',
  },
  {
    speaker: 1,
    at: '0:11',
    confidence: 94,
    text: 'The floor is ready on the ninth, so any day after that works for me.',
  },
  {
    speaker: 0,
    at: '0:19',
    confidence: 58,
    text: 'The lights arrive on the eleventh, I would not promise anything before.',
  },
  {
    speaker: 2,
    at: '0:27',
    confidence: 91,
    text: 'Then I print the invitations for the fourteenth.',
  },
  {
    speaker: 1,
    at: '0:33',
    confidence: 61,
    text: 'Can we keep one day in hand, in case the lights are late?',
  },
  {
    speaker: 0,
    at: '0:40',
    confidence: 96,
    text: 'Good. The fifteenth it is, and we confirm on the twelfth.',
  },
];

const START_NAMES = ['Speaker 1', 'Speaker 2', 'Speaker 3'];

const START_SPEAKERS = LINES.map((line) => line.speaker);

const SURE_FROM = 80;

function isUnsure(line: number, speakers: number[], checked: number[]) {
  const isLow = LINES[line].confidence < SURE_FROM;
  const isMoved = speakers[line] !== LINES[line].speaker;
  const isSettled = isMoved || checked.includes(line);
  return isLow && !isSettled;
}

function statusOf(unsure: number) {
  if (unsure === 0) {
    return 'Every line has its speaker.';
  }
  const lines = countOf(unsure, 'line');
  return `${lines} to check: the voices sound alike there.`;
}

function lineCountOf(speakers: number[], speaker: number) {
  const spoken = speakers.filter((current) => current === speaker);
  return countOf(spoken.length, 'line');
}

function avatarSeedOf(speaker: number) {
  return `voice-${speaker}`;
}

export default function AiStudio10() {
  const [names, setNames] = useState(START_NAMES);
  const [speakers, setSpeakers] = useState(START_SPEAKERS);
  const [checked, setChecked] = useState<number[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const id = useId();
  const fieldId = `${id}-name`;
  const name = draft.trim();
  const unsure = LINES.filter((_, index) =>
    isUnsure(index, speakers, checked)
  ).length;

  function startEdit(speaker: number) {
    setDraft(names[speaker]);
    setEditing(speaker);
  }

  function stopEdit(speaker: number) {
    setEditing(null);
    focusOn(`${id}-rename-${speaker}`);
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    if (editing === null || name === '') {
      return;
    }
    setNames(names.with(editing, name));
    stopEdit(editing);
  }

  function check(line: number) {
    setChecked([...checked, line]);
  }

  function reassign(line: number, speaker: number) {
    setSpeakers(speakers.with(line, speaker));
    check(line);
  }

  // NOTE: a closing menu gives the focus back to its trigger, which would take it from the name field.
  function focusAfterMenu() {
    return document.getElementById(fieldId) ?? true;
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='Opening day, planning call'
      hint={statusOf(unsure)}
      note='Fictional recording. Name a speaker once and every line follows.'
    >
      <div className='flex flex-wrap gap-2'>
        {names.map((speakerName, speaker) => {
          if (editing === speaker) {
            return (
              <form
                key={speaker}
                className='flex items-center gap-1.5'
                onSubmit={save}
              >
                <Input
                  ref={focusOnMount}
                  id={fieldId}
                  value={draft}
                  className='w-36'
                  aria-label='Name of the speaker'
                  onValueChange={setDraft}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      stopEdit(speaker);
                    }
                  }}
                />
                <Button type='submit' disabled={name === ''}>
                  Save name
                </Button>
              </form>
            );
          }
          return (
            <Button
              key={speaker}
              variant='outline'
              className='max-w-full'
              id={`${id}-rename-${speaker}`}
              aria-label={`Rename ${speakerName}`}
              onClick={() => startEdit(speaker)}
            >
              <Avatar seed={avatarSeedOf(speaker)} className='size-4' />
              <span className='truncate'>{speakerName}</span>
              <span className='text-muted-foreground text-xs'>
                {lineCountOf(speakers, speaker)}
              </span>
              <PencilIcon className='text-muted-foreground size-3' />
            </Button>
          );
        })}
      </div>
      <ol className='-mx-2 flex flex-col gap-0.5'>
        {LINES.map((line, index) => {
          const speaker = speakers[index];
          const isOpen = isUnsure(index, speakers, checked);
          return (
            <li key={index} className={cn(LINE, isOpen && 'bg-warning/10')}>
              <Avatar seed={avatarSeedOf(speaker)} className='mt-0.5 size-8' />
              <div className='min-w-0'>
                <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
                  <DropdownMenu>
                    <DropdownMenuTrigger className={TRIGGER}>
                      {names[speaker]}
                      <ChevronDownIcon />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent finalFocus={focusAfterMenu}>
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>Who says this</DropdownMenuLabel>
                        {names.map((option, optionIndex) => (
                          <DropdownMenuItem
                            key={optionIndex}
                            onClick={() => reassign(index, optionIndex)}
                          >
                            <Avatar
                              seed={avatarSeedOf(optionIndex)}
                              className='size-4'
                            />
                            {option}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuGroup>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => startEdit(speaker)}>
                        <PencilIcon />
                        Rename this speaker
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <span className='text-muted-foreground text-xs tabular-nums'>
                    {line.at}
                  </span>
                  {isOpen && (
                    <Badge variant='warning'>{line.confidence}% sure</Badge>
                  )}
                </div>
                <p className='text-[13px] leading-relaxed text-pretty'>
                  {line.text}
                </p>
                {isOpen && (
                  <Button
                    size='sm'
                    variant='link'
                    className='h-auto max-w-full px-0 pt-1 text-start wrap-anywhere whitespace-normal'
                    onClick={() => check(index)}
                  >
                    Yes, this is {names[speaker]}
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <p className={HINT}>
        Click a name in the transcript to give the line to someone else.
      </p>
      <LiveRegion message={statusOf(unsure)} />
    </PanelCard>
  );
}

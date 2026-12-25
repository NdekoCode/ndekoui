'use client';

import { Fragment, useState } from 'react';

import {
  AudioLinesIcon,
  PauseIcon,
  PlayIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf, wordsOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Label } from '@/registry/ndeko/ui/label';
import { LevelBars } from '@/registry/ndeko/ui/level-bars';
import { Slider } from '@/registry/ndeko/ui/slider';
import { Spinner } from '@/registry/ndeko/ui/spinner';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import {
  HINT,
  Meter,
  PICK,
  PanelCard,
  WELL,
  singleValueOf,
  useDelay,
  useSteps,
} from './_parts/panel';

const MAX_LETTERS = 280;

const MAKE_MS = 1_000;

const TICK_MS = 100;

const BASE_WORD_MS = 380;

const START_TEXT =
  'Good morning. The museum opens at ten, and the garden is free all day. Please leave large bags at the front desk.';

const VOICES = [
  { name: 'Marlow', character: 'Low and steady, for guides', pace: 1.1 },
  { name: 'Ottilie', character: 'Warm and close, for stories', pace: 1 },
  { name: 'Finch', character: 'Bright and quick, for notices', pace: 0.85 },
  { name: 'Sorrel', character: 'Soft and slow, for calm apps', pace: 1.25 },
];

const VOICE = 'flex items-center gap-2.5 p-2';

type Stage = 'empty' | 'making' | 'ready';

function clockOf(milliseconds: number) {
  const total = Math.round(milliseconds / 1_000);
  const minutes = Math.floor(total / 60);
  const seconds = String(total % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function wordClassOf(index: number, spoken: number, hasStarted: boolean) {
  const isCurrent = hasStarted && index === spoken;
  if (isCurrent) {
    return 'bg-primary/15 rounded-sm transition-colors duration-150';
  }
  const isAhead = hasStarted && index > spoken;
  if (isAhead) {
    return 'text-muted-foreground transition-colors duration-150';
  }
  return 'transition-colors duration-150';
}

function lettersLineOf(count: number) {
  if (count > MAX_LETTERS) {
    const extra = countOf(count - MAX_LETTERS, 'letter');
    return `${extra} too many`;
  }
  return `${count} of ${MAX_LETTERS} letters`;
}

function lettersClassOf(count: number) {
  if (count > MAX_LETTERS) {
    return 'text-destructive-ink text-xs tabular-nums';
  }
  return 'text-muted-foreground text-xs tabular-nums';
}

function playLabelOf(isPlaying: boolean) {
  if (isPlaying) {
    return 'Pause the reading';
  }
  return 'Play the reading';
}

export default function AiStudio09() {
  const [text, setText] = useState(START_TEXT);
  const [voiceIndex, setVoiceIndex] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [stage, setStage] = useState<Stage>('empty');
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const voice = VOICES[voiceIndex];
  const words = wordsOf(text);
  const wordMs = (BASE_WORD_MS * voice.pace) / speed;
  const length = words.length * wordMs;
  const letters = Array.from(text).length;
  const canMake = letters > 0 && letters <= MAX_LETTERS;
  const hasStarted = elapsed > 0;
  const spoken = Math.floor(elapsed / wordMs);
  const share = elapsed / Math.max(length, 1);

  useDelay(stage === 'making', MAKE_MS, () => {
    setStage('ready');
    setElapsed(0);
    setIsPlaying(true);
  });

  useSteps(isPlaying, TICK_MS, () => {
    const next = elapsed + TICK_MS;
    if (next >= length) {
      setIsPlaying(false);
      setElapsed(0);
      return;
    }
    setElapsed(next);
  });

  function forget() {
    setStage('empty');
    setIsPlaying(false);
    setElapsed(0);
  }

  function changeText(event: React.ChangeEvent<HTMLTextAreaElement>) {
    setText(event.target.value);
    forget();
  }

  function changeSpeed(next: number | readonly number[]) {
    setSpeed(singleValueOf(next));
    forget();
  }

  function pickVoice(index: number) {
    setVoiceIndex(index);
    forget();
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='Read a text aloud'
      note='Simulated reading: the words light up in time, no sound is played.'
    >
      <div className='grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]'>
        <div className='flex min-w-0 flex-col gap-2'>
          <Label className='flex-col items-stretch gap-1.5'>
            Text
            <Textarea
              value={text}
              className='min-h-32 font-normal'
              placeholder='Write what the voice should say'
              onChange={changeText}
            />
          </Label>
          <span className={lettersClassOf(letters)}>
            {lettersLineOf(letters)}
          </span>
          <div className='flex flex-col gap-2.5 pt-1'>
            <div className='flex justify-between text-[13px]'>
              <span>Speed</span>
              <span className='tabular-nums'>{speed.toFixed(1)}x</span>
            </div>
            <Slider
              value={speed}
              min={0.6}
              max={1.6}
              step={0.1}
              thumbLabels={['Reading speed']}
              onValueChange={changeSpeed}
            />
          </div>
        </div>
        <div role='group' aria-label='Voice' className='flex flex-col gap-0.5'>
          {VOICES.map((option, index) => {
            const isPicked = index === voiceIndex;
            return (
              <button
                key={option.name}
                type='button'
                aria-pressed={isPicked}
                className={cn(
                  PICK,
                  VOICE,
                  isPicked && 'bg-primary/[0.08]',
                  !isPicked && 'hover:bg-foreground/[0.04]'
                )}
                onClick={() => pickVoice(index)}
              >
                <Avatar seed={option.name} className='size-8' />
                <span className='min-w-0 text-[13px]'>
                  <span className='block font-medium'>{option.name}</span>
                  <span className='text-muted-foreground block text-xs'>
                    {option.character}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div
        className={cn(WELL, 'flex min-h-24 flex-col justify-center gap-3 p-3')}
      >
        {stage === 'empty' && (
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <p className={HINT}>The reading lasts about {clockOf(length)}.</p>
            <Button disabled={!canMake} onClick={() => setStage('making')}>
              <AudioLinesIcon />
              Make the reading
            </Button>
          </div>
        )}
        {stage === 'making' && (
          <div
            role='status'
            className='flex items-center justify-center gap-2 text-[13px]'
          >
            <Spinner label='Making the reading' />
            {voice.name} is reading the text
          </div>
        )}
        {stage === 'ready' && (
          <>
            <div className='flex items-center gap-3'>
              <Button
                size='icon'
                className='rounded-full'
                aria-label={playLabelOf(isPlaying)}
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying && <PauseIcon />}
                {!isPlaying && <PlayIcon />}
              </Button>
              <Meter value={share * 100} label='Reading progress' />
              <LevelBars
                isActive={isPlaying}
                count={5}
                className='h-4 gap-[2px]'
                barClassName='w-[2px]'
              />
              <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
                {clockOf(elapsed)} of {clockOf(length)}
              </span>
            </div>
            <p className='text-[13px] leading-relaxed text-pretty'>
              {words.map((word, index) => (
                <Fragment key={index}>
                  <span className={wordClassOf(index, spoken, hasStarted)}>
                    {word}
                  </span>{' '}
                </Fragment>
              ))}
            </p>
          </>
        )}
      </div>
    </PanelCard>
  );
}

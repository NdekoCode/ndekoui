'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';

import {
  CircleCheckIcon,
  MicIcon,
  PauseIcon,
  StopIcon,
  Trash2Icon,
} from '@/registry/ndeko/lib/icons';
import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaClock,
  MediaControls,
  PlayButton,
  TICK_MS,
  useMediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import { Button } from '@/registry/ndeko/ui/button';
import { LevelBars } from '@/registry/ndeko/ui/level-bars';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Waveform } from '@/registry/ndeko/ui/waveform';

import { useRecorder, type RecorderNews } from './_parts/recorder';
import { CARD } from './_parts/tracks';

const LIMIT = 60_000;

const BAR_COUNT = 56;

const METER_BARS = 32;

const STEP =
  'flex min-h-28 flex-col items-center justify-center gap-3 transition-opacity duration-200 starting:opacity-0';

type Step = 'idle' | 'recording' | 'paused' | 'review' | 'saved';

const ANNOUNCEMENTS: Record<Step, string> = {
  idle: '',
  recording: 'Recording',
  paused: 'Recording paused',
  review: 'Recording ready to play',
  saved: 'Recording saved',
};

type MicState = 'off' | 'asking' | 'blocked';

const HINTS: Record<MicState, string> = {
  off: 'Up to one minute',
  asking: 'Allow the microphone to start',
  blocked:
    'The microphone is blocked. Allow it in your browser, then try again.',
};

// NOTE: one bar for each group of samples, as high as its loudest one.
function fittedSamples(samples: readonly number[]) {
  const size = Math.ceil(samples.length / BAR_COUNT);
  const bars: number[] = [];
  for (let start = 0; start < samples.length; start += size) {
    const group = samples.slice(start, start + size);
    bars.push(Math.max(...group));
  }
  return bars;
}

export default function AudioPlayer10() {
  const player = useMediaPlayer({});
  const recorder = useRecorder();
  const [step, setStep] = useState<Step>('idle');
  const [micState, setMicState] = useState<MicState>('off');
  // NOTE: one loudness for each tick, so their count is also the length of the recording.
  const [samples, setSamples] = useState<readonly number[]>([]);
  const lengthRef = useRef(0);
  const isRecording = step === 'recording';
  const isCapturing = isRecording || step === 'paused';
  const elapsed = samples.length * TICK_MS;

  function hearNews(news: RecorderNews) {
    switch (news.kind) {
      case 'asking':
        setMicState('asking');
        return;
      case 'blocked':
        setMicState('blocked');
        return;
      case 'on':
        lengthRef.current = 0;
        setMicState('off');
        setSamples([]);
        setStep('recording');
        return;
      case 'ready':
        player.load({
          src: news.address,
          duration: lengthRef.current,
          canBeSilent: true,
        });
        setStep('review');
        return;
    }
  }

  function startRecording() {
    void recorder.start(hearNews);
  }

  function pauseRecording() {
    recorder.pause();
    setStep('paused');
  }

  function resumeRecording() {
    recorder.resume();
    setStep('recording');
  }

  function discardRecording() {
    player.pause();
    recorder.discard();
    setStep('idle');
  }

  function saveRecording() {
    player.pause();
    setStep('saved');
  }

  const capture = useEffectEvent(() => {
    const next = [...samples, recorder.level()];
    lengthRef.current = next.length * TICK_MS;
    setSamples(next);
    if (lengthRef.current >= LIMIT) {
      recorder.finish();
    }
  });

  useEffect(() => {
    if (!isRecording) {
      return;
    }
    const timer = setInterval(() => capture(), TICK_MS);
    return () => clearInterval(timer);
  }, [isRecording]);

  function lastLevel() {
    return samples.at(-1) ?? 0;
  }

  return (
    <div className={cn(CARD, 'flex w-full max-w-sm flex-col gap-4 p-4')}>
      <LiveRegion message={ANNOUNCEMENTS[step]} />
      {step === 'idle' && (
        <div className={STEP}>
          <Button
            size='icon-lg'
            className="size-12 [&_svg:not([class*='size-'])]:size-5"
            aria-label='Start recording'
            title='Start recording'
            onClick={startRecording}
          >
            <MicIcon />
          </Button>
          <p
            role='status'
            className='text-muted-foreground max-w-56 text-center text-xs'
          >
            {HINTS[micState]}
          </p>
        </div>
      )}
      {isCapturing && (
        <div className={STEP}>
          <LevelBars
            isActive={isRecording}
            level={lastLevel}
            count={METER_BARS}
            className='h-10'
          />
          <p className='text-sm font-medium tabular-nums'>
            {formatClock(elapsed)}
            <span className='text-muted-foreground font-normal'>
              {` of ${formatClock(LIMIT)}`}
            </span>
          </p>
          <div className='flex items-center gap-2'>
            {isRecording ? (
              <Button variant='outline' onClick={pauseRecording}>
                <PauseIcon />
                Pause
              </Button>
            ) : (
              <Button variant='outline' onClick={resumeRecording}>
                <MicIcon />
                Resume
              </Button>
            )}
            <Button onClick={recorder.finish}>
              <StopIcon />
              Finish recording
            </Button>
          </div>
        </div>
      )}
      {step === 'review' && (
        <AudioPlayer
          player={player}
          label='Your recording'
          className='rounded-lg'
        >
          <MediaControls className='flex min-h-28 flex-col justify-center gap-3'>
            <div className='flex items-center gap-3'>
              <PlayButton player={player} />
              <Waveform
                samples={fittedSamples(samples)}
                position={player.position}
                duration={player.duration}
                onSeek={player.seek}
                label='Seek in your recording'
              />
            </div>
            <div className='flex items-center gap-2'>
              <MediaClock player={player} className='me-auto' />
              <Button variant='ghost' onClick={discardRecording}>
                <Trash2Icon />
                Delete
              </Button>
              <Button onClick={saveRecording}>Save recording</Button>
            </div>
          </MediaControls>
        </AudioPlayer>
      )}
      {step === 'saved' && (
        <div className={STEP}>
          <CircleCheckIcon className='text-success-foreground size-6' />
          <p className='text-sm font-medium tabular-nums'>
            {`Recording saved, ${formatClock(elapsed)}`}
          </p>
          <Button variant='outline' onClick={discardRecording}>
            Record another
          </Button>
        </div>
      )}
    </div>
  );
}

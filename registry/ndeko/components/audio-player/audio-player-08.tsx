'use client';

import { useEffect, useId, useState } from 'react';

import { CheckCheckIcon, ChevronDownIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaClock,
  MediaControls,
  PlayButton,
  SpeedButton,
  useMediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { sketchedSamples, Waveform } from '@/registry/ndeko/ui/waveform';

const BAR_COUNT = 44;

const THEIR_BUBBLE = 'bg-foreground/[0.05] rounded-2xl rounded-es-md';

const MY_BUBBLE = 'bg-primary/10 rounded-2xl rounded-ee-md';

const CHEVRON =
  'transition-transform duration-150 motion-reduce:transition-none';

type VoiceNote = {
  id: string;
  sender: string;
  sentAt: string;
  duration: number;
  samples: readonly number[];
  isMine: boolean;
  src: string;
  transcript: string;
};

const NOTES: readonly VoiceNote[] = [
  {
    id: 'call',
    sender: 'You',
    sentAt: '18:04',
    duration: 16_000,
    samples: sketchedSamples(BAR_COUNT, 7),
    isMine: true,
    src: '/audio/call-me-back.m4a',
    transcript:
      'Hey, it’s me again. I’ve called, I wanna say, five times today and you haven’t picked up once. So I’m gonna try this again. Please call me back. I have some urgent things to talk to you about. Thanks. Bye.',
  },
  {
    id: 'story',
    sender: 'Noor Haddad',
    sentAt: '18:09',
    duration: 19_000,
    samples: sketchedSamples(BAR_COUNT, 2),
    isMine: false,
    src: '/audio/in-their-eyes.m4a',
    transcript:
      'I just can’t describe it, you know. Something happened when we locked eyes yesterday, like actual, true, authentic love. It was genuine. And I’ve never experienced that with anyone before. I just felt it, like it was in their eyes.',
  },
];

function bubbleClassOf(isMine: boolean) {
  if (isMine) {
    return MY_BUBBLE;
  }
  return THEIR_BUBBLE;
}

function transcriptLabelOf(isOpen: boolean) {
  if (isOpen) {
    return 'Hide transcript';
  }
  return 'Show transcript';
}

type VoiceBubbleProps = {
  note: VoiceNote;
  activeId: string | undefined;
  onPlay: (id: string) => void;
};

function VoiceBubble({ note, activeId, onPlay }: VoiceBubbleProps) {
  const transcriptId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const player = useMediaPlayer({
    src: note.src,
    duration: note.duration,
    canBeSilent: true,
  });
  const { isPlaying, pause } = player;
  const isOther = activeId !== note.id;

  useEffect(() => {
    if (isPlaying) {
      onPlay(note.id);
    }
  }, [isPlaying, note.id, onPlay]);

  useEffect(() => {
    if (isOther) {
      pause();
    }
  }, [isOther, pause]);

  return (
    <div className={cn('flex items-end gap-2', note.isMine && 'justify-end')}>
      {!note.isMine && <Avatar seed={note.sender} className='size-7' />}
      <AudioPlayer
        player={player}
        label={`Voice message from ${note.sender}`}
        className={cn('w-full max-w-76 p-2.5', bubbleClassOf(note.isMine))}
      >
        <MediaControls className='flex flex-col gap-1.5'>
          <div className='flex items-center gap-2.5'>
            <PlayButton player={player} />
            <Waveform
              samples={note.samples}
              position={player.position}
              duration={player.duration}
              onSeek={player.seek}
              label='Seek in the message'
              className='h-8'
            />
            <SpeedButton player={player} />
          </div>
          <div className='text-muted-foreground flex items-center gap-2 text-xs tabular-nums'>
            <MediaClock player={player} reading='remaining' />
            <Button
              variant='ghost'
              size='sm'
              className='rounded-md'
              aria-expanded={isOpen}
              aria-controls={transcriptId}
              onClick={() => setIsOpen(!isOpen)}
            >
              {transcriptLabelOf(isOpen)}
              <ChevronDownIcon
                className={cn(CHEVRON, isOpen && 'rotate-180')}
              />
            </Button>
            <span className='ms-auto'>{note.sentAt}</span>
            {note.isMine && (
              <>
                <CheckCheckIcon className='text-primary-ink size-3.5' />
                <span className='sr-only'>Heard</span>
              </>
            )}
          </div>
          <Fold open={isOpen} id={transcriptId}>
            <p className='px-1 pb-1 text-[13px]'>{note.transcript}</p>
          </Fold>
        </MediaControls>
      </AudioPlayer>
    </div>
  );
}

export default function AudioPlayer08() {
  const [activeId, setActiveId] = useState<string>();

  return (
    <div className='flex w-full max-w-md flex-col gap-3'>
      {NOTES.map((note) => (
        <VoiceBubble
          key={note.id}
          note={note}
          activeId={activeId}
          onPlay={setActiveId}
        />
      ))}
    </div>
  );
}

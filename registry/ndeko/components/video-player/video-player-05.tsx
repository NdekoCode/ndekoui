'use client';

import { useState } from 'react';

import {
  FireIcon,
  HeartIcon,
  SmileIcon,
  ThumbsUpIcon,
  UndoIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { spokenClockOf } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  MediaClock,
  MediaSeekBar,
  PlayButton,
  SpeedButton,
  useMediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  VideoControls,
  VideoPlayer,
  VideoStage,
} from '@/registry/ndeko/ui/video-player';

import { CARD, markStyleOf } from './_parts/control-row';
import { Scene } from './_parts/scene';

const DURATION = 38_000;

const ECHO = 1_600;

const MARK =
  'focus-visible:ring-ring/40 absolute top-0 flex size-6 -translate-x-1/2 items-center justify-center rounded-full bg-black/60 text-white outline-none transition-[scale,opacity] duration-200 ease-(--ease-out-strong) hover:scale-110 focus-visible:ring-[3px] starting:scale-95 starting:opacity-0 motion-reduce:transition-none [&_svg]:size-3.5';

const ECHOED =
  'pointer-events-none absolute end-4 top-4 z-10 flex size-12 items-center justify-center rounded-full bg-black/60 text-white transition-[scale,opacity] duration-200 ease-(--ease-out-strong) starting:scale-95 starting:opacity-0 motion-reduce:transition-none [&_svg]:size-6';

type Reaction = {
  label: string;
  Glyph: Icon;
};

const LOVE: Reaction = { label: 'Love', Glyph: HeartIcon };

const AGREE: Reaction = { label: 'Agree', Glyph: ThumbsUpIcon };

const SMILE: Reaction = { label: 'Smile', Glyph: SmileIcon };

const FIRE: Reaction = { label: 'Fire', Glyph: FireIcon };

const REACTIONS: readonly Reaction[] = [LOVE, AGREE, SMILE, FIRE];

type Mark = {
  id: number;
  at: number;
  reaction: Reaction;
  isMine: boolean;
};

const FIRST_MARKS: readonly Mark[] = [
  { id: 1, at: 7_000, reaction: SMILE, isMine: false },
  { id: 2, at: 24_000, reaction: AGREE, isMine: false },
];

function isEchoing(mark: Mark, position: number) {
  const since = position - mark.at;
  return since >= 0 && since < ECHO;
}

function nextIdOf(marks: readonly Mark[]) {
  const ids = marks.map((mark) => mark.id);
  return Math.max(0, ...ids) + 1;
}

export default function VideoPlayer05() {
  const player = useMediaPlayer({ duration: DURATION });
  const [marks, setMarks] = useState(FIRST_MARKS);
  const [message, setMessage] = useState('');
  const echo = marks.findLast((mark) => isEchoing(mark, player.position));
  const hasMine = marks.some((mark) => mark.isMine);

  function react(reaction: Reaction) {
    const { position } = player.peek();
    const mark = {
      id: nextIdOf(marks),
      at: position,
      reaction,
      isMine: true,
    };
    setMarks([...marks, mark]);
    setMessage(`${reaction.label} added at ${spokenClockOf(position)}`);
  }

  function undoReaction() {
    const last = marks.findLast((mark) => mark.isMine);
    setMarks(marks.filter((mark) => mark !== last));
    setMessage('Reaction removed');
  }

  return (
    <div className={cn(CARD, 'w-full max-w-sm p-3')}>
      <LiveRegion message={message} />
      <div className='flex items-center gap-2.5 pb-3'>
        <Avatar seed='Noor Haddad' className='size-8' />
        <div className='min-w-0'>
          <h3 className='truncate text-sm font-medium'>Noor Haddad</h3>
          <p className='text-muted-foreground text-xs'>Sent today at 09:42</p>
        </div>
      </div>
      <VideoPlayer
        player={player}
        label='Video message from Noor Haddad'
        className='aspect-square rounded-lg'
      >
        <VideoStage player={player}>
          <Scene kind='person' time={player.position} />
        </VideoStage>
        {echo && (
          <span key={echo.id} className={ECHOED} aria-hidden='true'>
            <echo.reaction.Glyph />
          </span>
        )}
        <VideoControls player={player} isPinned>
          <div className='relative h-6'>
            {marks.map(({ id, at, reaction }) => (
              <button
                key={id}
                type='button'
                className={MARK}
                style={markStyleOf(at, DURATION)}
                aria-label={`${reaction.label} at ${spokenClockOf(at)}, go there`}
                onClick={() => player.seek(at)}
              >
                <reaction.Glyph />
              </button>
            ))}
          </div>
          <MediaSeekBar player={player} label='Seek in the message' />
          <div className='flex items-center gap-1'>
            <PlayButton player={player} variant='ghost' />
            <MediaClock player={player} className='text-foreground' />
            <SpeedButton player={player} className='ms-auto' />
          </div>
        </VideoControls>
      </VideoPlayer>
      <div className='flex items-center gap-1 pt-2'>
        {REACTIONS.map((reaction) => (
          <Button
            key={reaction.label}
            variant='ghost'
            size='icon'
            aria-label={`${reaction.label} at this moment`}
            title={reaction.label}
            onClick={() => react(reaction)}
          >
            <reaction.Glyph />
          </Button>
        ))}
        <Button
          variant='ghost'
          className='ms-auto'
          disabled={!hasMine}
          onClick={undoReaction}
        >
          <UndoIcon />
          Undo reaction
        </Button>
      </div>
    </div>
  );
}

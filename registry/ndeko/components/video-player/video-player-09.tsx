'use client';

import { useEffect } from 'react';

import { formatClock } from '@/registry/ndeko/lib/media-clock';
import {
  MediaSeekBar,
  PlayButton,
  TICK_MS,
  useMediaPlayer,
  VolumeControl,
  type MediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import {
  FullscreenButton,
  VideoControls,
  VideoPlayer,
  VideoStage,
} from '@/registry/ndeko/ui/video-player';

import { Scene } from './_parts/scene';

const RECORDED = 150_000;

const DELAY = 2_000;

const NEAR = 4_000;

type LivePlayer = Pick<MediaPlayer, 'peek' | 'play' | 'seek'>;

function goLive({ peek, play, seek }: LivePlayer) {
  const { duration } = peek();
  seek(duration - DELAY);
  play();
}

function LiveBadge({ isLive }: { isLive: boolean }) {
  if (isLive) {
    return <Badge variant='success'>Live</Badge>;
  }
  return <Badge variant='secondary'>Behind live</Badge>;
}

// NOTE: a broadcast grows while it is watched, and playback never passes the live moment.
function useBroadcast({ peek, play, seek, write }: MediaPlayer) {
  useEffect(() => {
    function extend() {
      const { duration, hasEnded, position } = peek();
      const edge = duration + TICK_MS;
      const live = edge - DELAY;
      write({ duration: edge, buffered: edge });
      if (hasEnded) {
        goLive({ peek, play, seek });
        return;
      }
      if (position > live) {
        seek(live);
      }
    }

    const timer = setInterval(extend, TICK_MS);
    return () => clearInterval(timer);
  }, [peek, play, seek, write]);
}

export default function VideoPlayer09() {
  const player = useMediaPlayer({
    duration: RECORDED,
    position: RECORDED - DELAY,
  });
  const behind = player.duration - player.position;
  const isLive = behind <= NEAR;

  useBroadcast(player);

  return (
    <VideoPlayer
      player={player}
      label='Harbour camera, live'
      className='max-w-3xl'
    >
      <VideoStage player={player}>
        <Scene kind='harbour' time={player.position} />
      </VideoStage>
      <div className='absolute start-3 top-3 z-10 flex items-center gap-2 text-xs text-white'>
        <LiveBadge isLive={isLive} />
        <span className='truncate font-medium [text-shadow:0_1px_2px_rgb(0_0_0/0.6)]'>
          Harbour camera
        </span>
      </div>
      <VideoControls player={player}>
        <MediaSeekBar player={player} label='Seek in the broadcast' />
        <div className='flex items-center gap-1'>
          <PlayButton player={player} variant='ghost' />
          <VolumeControl player={player} className='@max-md:[&>div]:hidden' />
          {!isLive && (
            <>
              <span className='text-foreground ms-3 text-xs tabular-nums'>
                {`${formatClock(behind)} behind`}
              </span>
              <Button
                variant='secondary'
                size='sm'
                className='rounded-md'
                onClick={() => goLive(player)}
              >
                Go back to live
              </Button>
            </>
          )}
          <FullscreenButton player={player} className='ms-auto' />
        </div>
      </VideoControls>
    </VideoPlayer>
  );
}

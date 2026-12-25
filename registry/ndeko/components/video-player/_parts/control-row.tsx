'use client';

import {
  MediaClock,
  PlayButton,
  VolumeControl,
  type MediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import { shareOf } from '@/registry/ndeko/ui/media-scrubber';
import { FullscreenButton } from '@/registry/ndeko/ui/video-player';

const CARD =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

function markStyleOf(at: number, duration: number) {
  const percent = shareOf(at, duration) * 100;
  return { left: `clamp(0.75rem,${percent}%,calc(100% - 0.75rem))` };
}

type ControlRowProps = {
  player: MediaPlayer;
  children?: React.ReactNode;
};

function ControlRow({ player, children }: ControlRowProps) {
  return (
    <div className='flex items-center gap-1'>
      <PlayButton player={player} variant='ghost' />
      <VolumeControl player={player} className='@max-md:[&>div]:hidden' />
      <MediaClock player={player} className='text-foreground ms-3' />
      <div className='ms-auto flex items-center gap-1'>
        {children}
        <FullscreenButton player={player} />
      </div>
    </div>
  );
}

export { CARD, ControlRow, markStyleOf };

'use client';

import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaClock,
  MediaControls,
  MediaSeekBar,
  VolumeControl,
} from '@/registry/ndeko/ui/audio-player';

import { CoverArt } from './_parts/cover-art';
import { Transport, usePlaylist } from './_parts/playlist';
import { TrackRow } from './_parts/track-row';
import { CARD, LOW_TIDE, TRACKS, type Track } from './_parts/tracks';

function albumLengthOf(tracks: readonly Track[]) {
  let total = 0;
  for (const track of tracks) {
    total += track.duration;
  }
  return `${tracks.length} tracks, ${formatClock(total)}`;
}

export default function AudioPlayer03() {
  const playlist = usePlaylist(TRACKS, LOW_TIDE);
  const { player, track } = playlist;

  return (
    <AudioPlayer
      player={player}
      label='Rooms by the water'
      className={cn(CARD, '@container w-full max-w-2xl p-4')}
    >
      <MediaControls className='grid gap-4 @lg:grid-cols-[14rem_minmax(0,1fr)]'>
        <div className='flex flex-col gap-3'>
          <CoverArt cover='harbour' className='w-full max-w-56 rounded-lg' />
          <div>
            <h3 className='text-sm font-medium'>Rooms by the water</h3>
            <p className='text-muted-foreground text-xs'>
              {albumLengthOf(TRACKS)}
            </p>
          </div>
        </div>
        <div className='flex min-w-0 flex-col gap-3'>
          <ol className='flex flex-col gap-0.5'>
            {TRACKS.map((item, index) => (
              <li key={item.id}>
                <TrackRow playlist={playlist} track={item} number={index + 1} />
              </li>
            ))}
          </ol>
          <div className='flex flex-col gap-1 px-2'>
            <MediaSeekBar player={player} label={`Seek in ${track.title}`} />
            <div className='flex justify-between'>
              <MediaClock player={player} reading='elapsed' />
              <MediaClock player={player} reading='duration' />
            </div>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <Transport playlist={playlist} />
              <VolumeControl player={player} />
            </div>
          </div>
        </div>
      </MediaControls>
    </AudioPlayer>
  );
}

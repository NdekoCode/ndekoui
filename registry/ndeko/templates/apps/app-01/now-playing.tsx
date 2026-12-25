'use client';

import {
  CaptionsIcon,
  PauseIcon,
  PlayIcon,
  PlaylistIcon,
  RepeatIcon,
  RepeatOneIcon,
  ShuffleIcon,
  SkipBackIcon,
  SkipForwardIcon,
  Volume2Icon,
  VolumeXIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';
import { Slider } from '@/registry/ndeko/ui/slider';

import { albumOf, type Track } from './data';
import {
  clockOf,
  cycleRepeat,
  go,
  heardVolumeOf,
  next,
  playingOf,
  previous,
  seek,
  setVolume,
  toggle,
  toggleMute,
  togglePanel,
  toggleShuffle,
  type Page,
  type Repeat,
} from './model';
import { GlyphSwap, LikeButton } from './parts';
import type { Store } from './store';

const TOGGLE =
  'text-muted-foreground aria-pressed:bg-primary/10 aria-pressed:text-primary-ink rounded-full';

const REPEAT_LABELS: Record<Repeat, string> = {
  off: 'Repeat is off',
  all: 'Repeating the queue',
  one: 'Repeating this song',
};

const POSITION_LABELS = ['Position in the song'];

const VOLUME_LABELS = ['Volume'];

function playLabelOf(isPlaying: boolean) {
  if (isPlaying) {
    return 'Pause';
  }
  return 'Play';
}

function muteLabelOf(isSilent: boolean) {
  if (isSilent) {
    return 'Turn the sound on';
  }
  return 'Mute';
}

function firstOf(value: number | readonly number[]) {
  if (typeof value === 'number') {
    return value;
  }
  return value[0];
}

type StoreProps = {
  store: Store;
};

type ToolProps = {
  label: string;
  isOn: boolean;
  className?: string;
  onPress: () => void;
  children: React.ReactNode;
};

function Tool({ label, isOn, className, onPress, children }: ToolProps) {
  return (
    <Button
      variant='ghost'
      size='icon-sm'
      className={cn(TOGGLE, className)}
      aria-label={label}
      aria-pressed={isOn}
      onClick={onPress}
    >
      {children}
    </Button>
  );
}

function Transport({ store }: StoreProps) {
  const { player, act } = store;
  const { isPlaying, isShuffled, repeat } = player;

  return (
    <div
      role='group'
      aria-label='Playback'
      className='flex items-center gap-1.5'
    >
      <Tool
        label='Shuffle'
        isOn={isShuffled}
        className='hidden @4xl:inline-flex'
        onPress={() => act(toggleShuffle)}
      >
        <ShuffleIcon />
      </Tool>
      <Button
        variant='ghost'
        size='icon'
        className='hidden rounded-full @md:inline-flex'
        aria-label='Previous song'
        onClick={() => act(previous)}
      >
        <SkipBackIcon />
      </Button>
      <Button
        size='icon-lg'
        aria-label={playLabelOf(isPlaying)}
        onClick={() => act(toggle)}
      >
        <GlyphSwap isOn={isPlaying} on={<PauseIcon />} off={<PlayIcon />} />
      </Button>
      <Button
        variant='ghost'
        size='icon'
        className='rounded-full'
        aria-label='Next song'
        onClick={() => act(next)}
      >
        <SkipForwardIcon />
      </Button>
      <Tool
        label={REPEAT_LABELS[repeat]}
        isOn={repeat !== 'off'}
        className='hidden @4xl:inline-flex'
        onPress={() => act(cycleRepeat)}
      >
        <GlyphSwap
          isOn={repeat === 'one'}
          on={<RepeatOneIcon />}
          off={<RepeatIcon />}
        />
      </Tool>
    </div>
  );
}

function Progress({ store, track }: StoreProps & { track: Track }) {
  const { player, act } = store;
  const { elapsed } = player;
  const length = clockOf(track.seconds);

  return (
    <div className='flex w-full items-center gap-2.5'>
      <span className='text-muted-foreground w-9 text-end text-xs tabular-nums'>
        {clockOf(elapsed)}
      </span>
      <Slider
        className='min-w-0 flex-1'
        value={[elapsed]}
        max={track.seconds}
        step={1}
        thumbLabels={POSITION_LABELS}
        getAriaValueText={(_, value) => `${clockOf(value)} of ${length}`}
        onValueChange={(value) =>
          act((current) => seek(current, firstOf(value)))
        }
      />
      <span className='text-muted-foreground w-9 text-xs tabular-nums'>
        {length}
      </span>
    </div>
  );
}

function Volume({ store }: StoreProps) {
  const { player, act } = store;
  const volume = heardVolumeOf(player);
  const isSilent = volume === 0;

  return (
    <div className='hidden w-32 items-center gap-1.5 @5xl:flex'>
      <Button
        variant='ghost'
        size='icon-sm'
        className='text-muted-foreground rounded-full'
        aria-label={muteLabelOf(isSilent)}
        onClick={() => act(toggleMute)}
      >
        <GlyphSwap isOn={isSilent} on={<VolumeXIcon />} off={<Volume2Icon />} />
      </Button>
      <Slider
        className='min-w-0 flex-1'
        value={[volume]}
        thumbLabels={VOLUME_LABELS}
        onValueChange={(value) =>
          act((current) => setVolume(current, firstOf(value)))
        }
      />
    </div>
  );
}

export function NowPlaying({ store }: StoreProps) {
  const { player, act } = store;
  const { panel } = player;
  const track = playingOf(player);
  if (!track) {
    return (
      <footer className='text-muted-foreground flex h-16 shrink-0 items-center justify-center text-[13px]'>
        The queue is empty. Pick a song to start.
      </footer>
    );
  }
  const album = albumOf(track.album);
  const page: Page = { kind: 'album', id: album.id };

  return (
    <footer
      aria-label='Now playing'
      className='grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-3 pt-2 pb-3 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)] @4xl:px-4 @4xl:py-2.5'
    >
      <div className='flex min-w-0 items-center gap-2.5'>
        <button
          type='button'
          aria-label={`Open ${album.title}`}
          className='focus-visible:ring-ring/25 shrink-0 cursor-pointer rounded-md outline-none focus-visible:ring-[3px]'
          onClick={() => act((current) => go(current, page))}
        >
          <MeshTile seed={album.title} className='block size-11 rounded-md' />
        </button>
        <div className='min-w-0'>
          <p className='truncate text-[13px] font-medium'>{track.title}</p>
          <p className='text-muted-foreground truncate text-xs'>
            {album.artist}
          </p>
        </div>
        <LikeButton
          store={store}
          track={track}
          className='hidden @md:inline-flex'
        />
      </div>
      <div className='contents @4xl:flex @4xl:flex-col @4xl:items-center @4xl:gap-0.5'>
        <Transport store={store} />
        <div className='col-span-2 w-full @4xl:max-w-xl'>
          <Progress store={store} track={track} />
        </div>
      </div>
      <div className='col-span-2 flex items-center justify-end gap-1 @max-4xl:hidden @4xl:col-span-1'>
        <Tool
          label='Lyrics'
          isOn={panel === 'lyrics'}
          onPress={() => act((current) => togglePanel(current, 'lyrics'))}
        >
          <CaptionsIcon />
        </Tool>
        <Tool
          label='Queue'
          isOn={panel === 'queue'}
          onPress={() => act((current) => togglePanel(current, 'queue'))}
        >
          <PlaylistIcon />
        </Tool>
        <Volume store={store} />
      </div>
    </footer>
  );
}

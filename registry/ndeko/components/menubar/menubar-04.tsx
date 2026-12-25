'use client';

import { useEffect, useState } from 'react';

import {
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
} from '@/registry/ndeko/ui/menubar';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-sm flex-col gap-4 rounded-xl p-2 pb-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const FILL =
  'bg-primary block h-full w-full origin-left rounded-full transition-transform duration-200 ease-linear motion-reduce:transition-none';

const TICK_MS = 1000;

const SPEEDS = [
  { value: '0.75', label: 'Slower, 0.75x' },
  { value: '1', label: 'Normal' },
  { value: '1.25', label: 'Faster, 1.25x' },
  { value: '1.5', label: 'Fastest, 1.5x' },
];

const TRACKS = [
  {
    title: 'Harbour at Low Tide',
    artist: 'Quiet Ferries',
    seconds: 214.0,
  },
  {
    title: 'Paper Lanterns',
    artist: 'Ode Marrow',
    seconds: 187.0,
  },
  {
    title: 'Second Window',
    artist: 'The Slow Lifts',
    seconds: 242.0,
  },
  {
    title: 'Cobalt Morning',
    artist: 'Ode Marrow',
    seconds: 168.0,
  },
];

type Playhead = { index: number; elapsed: number };

const FIRST_PLAYHEAD: Playhead = { index: 0, elapsed: 48 };

function clockOf(seconds: number) {
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const rest = String(whole % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

function after(index: number) {
  return (index + 1) % TRACKS.length;
}

function before(index: number) {
  return (index + TRACKS.length - 1) % TRACKS.length;
}

function tickedOf(
  { index, elapsed }: Playhead,
  pace: number,
  repeats: boolean
): Playhead {
  const next = elapsed + pace;
  if (next < TRACKS[index].seconds) {
    return { index, elapsed: next };
  }
  if (repeats) {
    return { index, elapsed: 0 };
  }
  return { index: after(index), elapsed: 0 };
}

function playLabelOf(isPlaying: boolean) {
  if (isPlaying) {
    return 'Pause';
  }
  return 'Play';
}

export default function Menubar04() {
  const [playhead, setPlayhead] = useState(FIRST_PLAYHEAD);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState('1');
  const [repeats, setRepeats] = useState(false);
  const { index, elapsed } = playhead;
  const track = TRACKS[index];
  const share = Math.min(elapsed / track.seconds, 1);
  const playLabel = playLabelOf(isPlaying);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    const pace = Number(speed);
    const timer = setInterval(() => {
      setPlayhead((current) => tickedOf(current, pace, repeats));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [isPlaying, speed, repeats]);

  function goTo(next: number) {
    setPlayhead({ index: next, elapsed: 0 });
  }

  return (
    <section aria-label='Music player' className={CARD}>
      <Menubar label='Player' className='bg-transparent shadow-none ring-0'>
        <MenubarMenu value='playback' label='Playback'>
          <MenubarItem onClick={() => setIsPlaying(!isPlaying)}>
            {playLabel}
          </MenubarItem>
          <MenubarItem onClick={() => goTo(after(index))}>
            Next track
          </MenubarItem>
          <MenubarItem onClick={() => goTo(before(index))}>
            Previous track
          </MenubarItem>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger>Speed</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarRadioGroup value={speed} onValueChange={setSpeed}>
                {SPEEDS.map(({ value, label }) => (
                  <MenubarRadioItem key={value} value={value}>
                    {label}
                  </MenubarRadioItem>
                ))}
              </MenubarRadioGroup>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarCheckboxItem checked={repeats} onCheckedChange={setRepeats}>
            Repeat this track
          </MenubarCheckboxItem>
        </MenubarMenu>
        <MenubarMenu value='queue' label='Queue'>
          {TRACKS.map((listed, place) => (
            <MenubarItem
              key={listed.title}
              disabled={place === index}
              onClick={() => goTo(place)}
            >
              <span className='min-w-0 flex-1 truncate'>{listed.title}</span>
              <span className='text-muted-foreground ps-6 text-xs tabular-nums'>
                {clockOf(listed.seconds)}
              </span>
            </MenubarItem>
          ))}
        </MenubarMenu>
      </Menubar>
      <div className='flex items-center gap-3 px-2'>
        <MeshTile seed={track.title} className='size-16 shrink-0 rounded-lg' />
        <div className='min-w-0 flex-1'>
          <p aria-live='polite' className='truncate text-sm font-medium'>
            {track.title}
          </p>
          <p className='text-muted-foreground truncate text-xs'>
            {track.artist}
          </p>
        </div>
      </div>
      <div className='flex flex-col gap-1.5 px-2'>
        <div className='bg-foreground/[0.08] h-1 overflow-hidden rounded-full'>
          <span className={FILL} style={{ transform: `scaleX(${share})` }} />
        </div>
        <div className='text-muted-foreground flex justify-between text-xs tabular-nums'>
          <span>{clockOf(elapsed)}</span>
          <span>{`${speed}x`}</span>
          <span>{clockOf(track.seconds)}</span>
        </div>
      </div>
      <div className='flex items-center justify-center gap-2'>
        <Button
          variant='ghost'
          size='icon'
          aria-label='Previous track'
          onClick={() => goTo(before(index))}
        >
          <SkipBackIcon />
        </Button>
        <Button
          size='icon-lg'
          aria-label={playLabel}
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </Button>
        <Button
          variant='ghost'
          size='icon'
          aria-label='Next track'
          onClick={() => goTo(after(index))}
        >
          <SkipForwardIcon />
        </Button>
      </div>
    </section>
  );
}

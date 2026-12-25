'use client';

import { useEffect, useRef, useState } from 'react';

import { speechLevelAt } from '@/registry/ndeko/lib/speech-envelope';
import { cn } from '@/registry/ndeko/lib/utils';
import { TICK_MS } from '@/registry/ndeko/ui/audio-player';

const FRAME = 'block size-full';

const FOOTAGE = 'object-cover';

const PART =
  'transition-transform duration-100 ease-linear motion-reduce:transition-none';

const VOICE_SEED = 3;

const FURTHEST_DRIFT = 0.4;

const FASTEST = 4;

const REST_AFTER = 400;

type SceneKind = 'coast' | 'city' | 'balloon' | 'lesson' | 'harbour' | 'person';

type Layer = {
  d: string;
  fill: string;
  x?: number;
  y?: number;
};

const FULL = 'M0 0H320V180H0Z';

const DISC = 'M-20 0a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z';

function swing(seconds: number, period: number, reach: number) {
  const turn = (seconds / period) * Math.PI * 2;
  return Math.sin(turn) * reach;
}

function coastLayersAt(seconds: number): Layer[] {
  const sunX = 160 + swing(seconds, 90, 90);
  const sunY = 62 + swing(seconds, 60, 22);
  const boatX = 150 + swing(seconds, 48, 100);
  const boatY = 118 + swing(seconds, 3.2, 2);
  const swell = swing(seconds, 5, 14);
  return [
    { d: FULL, fill: 'color-mix(in oklab,var(--series-1) 35%,white)' },
    { d: DISC, fill: 'var(--series-4)', x: sunX, y: sunY },
    {
      d: 'M0 108L46 78 88 100 132 70 186 104 244 82 320 108Z',
      fill: 'color-mix(in oklab,var(--series-1) 60%,white)',
    },
    { d: 'M0 106H320V180H0Z', fill: 'var(--series-1)' },
    { d: 'M-2 -34V-6H-20ZM2 -28L18 -6H2Z', fill: 'white', x: boatX, y: boatY },
    {
      d: 'M-26 -2H24L16 8H-18Z',
      fill: 'color-mix(in oklab,var(--series-5) 80%,black)',
      x: boatX,
      y: boatY,
    },
    {
      d: 'M-40 132Q-20 124 0 132T40 132T80 132T120 132T160 132T200 132T240 132T280 132T320 132T360 132V180H-40Z',
      fill: 'color-mix(in oklab,var(--series-1) 85%,black)',
      x: swell,
    },
    {
      d: 'M-40 152Q-20 145 0 152T40 152T80 152T120 152T160 152T200 152T240 152T280 152T320 152T360 152V180H-40Z',
      fill: 'color-mix(in oklab,var(--series-1) 65%,black)',
      x: -swell,
    },
  ];
}

function cityLayersAt(seconds: number): Layer[] {
  const far = swing(seconds, 80, 20);
  const near = swing(seconds, 80, 44);
  const tram = 160 + swing(seconds, 26, 190);
  return [
    { d: FULL, fill: 'color-mix(in oklab,var(--series-3) 45%,black)' },
    {
      d: DISC,
      fill: 'color-mix(in oklab,var(--series-4) 45%,white)',
      x: 236,
      y: 44,
    },
    {
      d: 'M-60 180V86H-24V66H4V96H38V56H70V104H104V72H136V92H170V60H200V100H236V78H270V94H300V64H336V90H380V180Z',
      fill: 'color-mix(in oklab,var(--series-3) 70%,black)',
      x: far,
    },
    {
      d: 'M-60 180V120H-30V98H10V132H52V108H92V138H130V104H168V126H210V96H246V134H290V112H330V128H380V180Z',
      fill: 'color-mix(in oklab,var(--series-3) 28%,black)',
      x: near,
    },
    {
      d: 'M-20 106H-14V114H-20ZM20 140H26V146H20ZM64 116H70V124H64ZM78 116H84V124H78ZM142 112H148V120H142ZM222 104H228V112H222ZM222 120H228V128H222ZM304 120H310V128H304Z',
      fill: 'var(--series-4)',
      x: near,
    },
    {
      d: 'M0 158H320V180H0Z',
      fill: 'color-mix(in oklab,var(--series-3) 14%,black)',
    },
    { d: 'M-34 -16H34V6H-34Z', fill: 'var(--series-5)', x: tram, y: 156 },
    {
      d: 'M-28 -11H-14V-2H-28ZM-9 -11H5V-2H-9ZM10 -11H24V-2H10Z',
      fill: 'color-mix(in oklab,var(--series-4) 40%,white)',
      x: tram,
      y: 156,
    },
  ];
}

function balloonLayersAt(seconds: number): Layer[] {
  const balloonX = 160 + swing(seconds, 70, 84);
  const balloonY = 66 + swing(seconds, 14, 14);
  const cloud = swing(seconds, 100, 60);
  const ridge = swing(seconds, 120, 18);
  return [
    { d: FULL, fill: 'color-mix(in oklab,var(--series-2) 25%,white)' },
    {
      d: 'M40 44H104A10 10 0 0 0 96 28A16 16 0 0 0 66 24A12 12 0 0 0 46 32A7 7 0 0 0 40 44ZM214 66H270A8 8 0 0 0 262 54A13 13 0 0 0 238 50A10 10 0 0 0 214 66Z',
      fill: 'white',
      x: cloud,
    },
    {
      d: 'M-40 180V126Q30 92 100 122T230 116T360 120V180Z',
      fill: 'color-mix(in oklab,var(--series-2) 60%,white)',
      x: ridge,
    },
    {
      d: 'M0 -34A26 26 0 0 1 26 -8Q24 10 8 24H-8Q-24 10 -26 -8A26 26 0 0 1 0 -34Z',
      fill: 'var(--series-5)',
      x: balloonX,
      y: balloonY,
    },
    {
      d: 'M0 -34Q12 -10 4 24H-4Q-12 -10 0 -34ZM-6 30H6V38H-6Z',
      fill: 'color-mix(in oklab,var(--series-4) 80%,white)',
      x: balloonX,
      y: balloonY,
    },
    { d: 'M0 180V152Q70 122 150 148T320 142V180Z', fill: 'var(--series-2)' },
  ];
}

function lessonLayersAt(seconds: number): Layer[] {
  const first = 14 + swing(seconds, 11, 14);
  const second = 18 + swing(seconds, 8, 18);
  const third = 12 + swing(seconds, 14, 12);
  const pointerX = 196 + swing(seconds, 9, 54);
  const pointerY = 84 + swing(seconds, 6, 26);
  return [
    { d: FULL, fill: 'color-mix(in oklab,var(--series-1) 18%,white)' },
    { d: 'M36 24H284V156H36Z', fill: 'white' },
    {
      d: 'M52 40H128V47H52ZM52 58H112V62H52ZM52 70H120V74H52ZM52 82H104V86H52Z',
      fill: 'color-mix(in oklab,var(--series-1) 45%,white)',
    },
    { d: 'M152 70H176V200H152Z', fill: 'var(--series-1)', y: first },
    { d: 'M190 60H214V200H190Z', fill: 'var(--series-2)', y: second },
    { d: 'M228 78H252V200H228Z', fill: 'var(--series-4)', y: third },
    { d: 'M36 142H284V156H36Z', fill: 'white' },
    {
      d: 'M0 156H320V180H0Z',
      fill: 'color-mix(in oklab,var(--series-1) 40%,white)',
    },
    {
      d: 'M144 140H262V142H144Z',
      fill: 'color-mix(in oklab,var(--series-1) 50%,black)',
    },
    {
      d: 'M0 0L0 20 5 15 9 23 12 21 8 14 15 13Z',
      fill: 'color-mix(in oklab,var(--series-1) 30%,black)',
      x: pointerX,
      y: pointerY,
    },
  ];
}

function personLayersAt(seconds: number): Layer[] {
  const swayX = swing(seconds, 5, 3);
  const swayY = swing(seconds, 3.4, 1.6);
  const voice = speechLevelAt(seconds * 1000, VOICE_SEED);
  const jaw = swayY + voice * 5;
  return [
    { d: FULL, fill: 'color-mix(in oklab,var(--series-2) 45%,white)' },
    {
      d: 'M24 0H104V92H24Z',
      fill: 'color-mix(in oklab,var(--series-2) 18%,white)',
    },
    {
      d: 'M262 180V120H300V180ZM281 120Q250 104 256 74Q280 84 281 120Q284 82 310 78Q312 108 281 120Z',
      fill: 'color-mix(in oklab,var(--series-2) 70%,black)',
    },
    {
      d: 'M92 190Q94 138 142 130H178Q226 138 228 190Z',
      fill: 'var(--series-5)',
      x: swayX * 0.5,
    },
    {
      d: 'M148 108H172V136Q160 146 148 136Z',
      fill: 'oklch(0.62 0.07 55)',
      x: swayX * 0.7,
    },
    {
      d: 'M130 72A30 32 0 0 1 190 72V88A30 32 0 0 1 130 88Z',
      fill: 'oklch(0.7 0.08 58)',
      x: swayX,
      y: swayY,
    },
    {
      d: 'M126 82Q120 36 160 34T194 82Q190 60 170 56Q146 64 134 58Q128 66 126 82Z',
      fill: 'oklch(0.3 0.04 50)',
      x: swayX,
      y: swayY,
    },
    {
      d: 'M150 98H170Q168 108 160 108T150 98Z',
      fill: 'oklch(0.4 0.1 25)',
      x: swayX,
      y: jaw,
    },
    {
      d: 'M148 92H172V99H148Z',
      fill: 'oklch(0.7 0.08 58)',
      x: swayX,
      y: swayY,
    },
    {
      d: 'M145 78a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM169 78a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z',
      fill: 'oklch(0.25 0.03 50)',
      x: swayX,
      y: swayY,
    },
  ];
}

const LAYERS_AT: Record<SceneKind, (seconds: number) => Layer[]> = {
  coast: coastLayersAt,
  city: cityLayersAt,
  balloon: balloonLayersAt,
  lesson: lessonLayersAt,
  harbour: cityLayersAt,
  person: personLayersAt,
};

function layerStyleOf({ fill, x = 0, y = 0 }: Layer) {
  const left = x.toFixed(2);
  const top = y.toFixed(2);
  return { fill, transform: `translate(${left}px,${top}px)` };
}

function ignoreRefusal() {}

// NOTE: keeps a muted loop at the time of a simulated player: it runs while that time moves on, and rests on one frame otherwise.
function createFollower(video: HTMLVideoElement) {
  let earlier: number | undefined;
  let time = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function rest() {
    video.pause();
  }

  function targetOf() {
    return (time / 1000) % video.duration;
  }

  function placeStill() {
    if (Number.isFinite(video.duration)) {
      rest();
      video.currentTime = targetOf();
    }
  }

  function placeMoving(speed: number) {
    const length = video.duration;
    if (!Number.isFinite(length)) {
      return;
    }
    const target = targetOf();
    const gap = Math.abs(video.currentTime - target);
    const drift = Math.min(gap, length - gap);
    if (drift > FURTHEST_DRIFT) {
      video.currentTime = target;
    }
    video.playbackRate = speed;
    if (video.paused) {
      video.play().catch(ignoreRefusal);
    }
  }

  function speedAt(next: number) {
    if (earlier === undefined) {
      return 0;
    }
    return (next - earlier) / TICK_MS;
  }

  function follow(next: number) {
    const speed = speedAt(next);
    const isMoving = speed > 0;
    const isSteady = speed <= FASTEST;
    earlier = next;
    time = next;
    clearTimeout(timer);
    if (isMoving && isSteady) {
      placeMoving(speed);
      timer = setTimeout(rest, REST_AFTER);
      return;
    }
    placeStill();
  }

  function close() {
    clearTimeout(timer);
    video.removeEventListener('loadedmetadata', placeStill);
  }

  video.addEventListener('loadedmetadata', placeStill);

  return { close, follow };
}

function useFollower(time: number) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const followerRef = useRef<ReturnType<typeof createFollower>>(undefined);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    const follower = createFollower(video);
    followerRef.current = follower;
    // NOTE: footage of a page rendered on the server can fail before React listens, so it is asked for again.
    if (video.error) {
      video.load();
    }
    return follower.close;
  }, []);

  useEffect(() => {
    followerRef.current?.follow(time);
  }, [time]);

  return videoRef;
}

type SceneProps = {
  kind: SceneKind;
  // NOTE: in milliseconds.
  time: number;
  className?: string;
};

function Scene({ kind, time, className }: SceneProps) {
  const videoRef = useFollower(time);
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed) {
    const layers = LAYERS_AT[kind](time / 1000);
    return (
      <svg
        className={cn(FRAME, className)}
        viewBox='0 0 320 180'
        preserveAspectRatio='xMidYMid slice'
        aria-hidden='true'
      >
        {layers.map((layer, index) => (
          <path
            key={index}
            className={PART}
            d={layer.d}
            style={layerStyleOf(layer)}
          />
        ))}
      </svg>
    );
  }

  return (
    <video
      ref={videoRef}
      data-scene={kind}
      src={`/videos/${kind}.mp4`}
      muted
      loop
      playsInline
      preload='auto'
      aria-hidden='true'
      className={cn(FRAME, FOOTAGE, className)}
      onError={() => setHasFailed(true)}
    />
  );
}

export { Scene, type SceneKind };

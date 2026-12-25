'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
} from '@/registry/ndeko/ui/menubar';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-xl flex-col gap-1 rounded-2xl p-1';

const BOARD =
  'bg-card hairline-ring ring-border relative flex h-72 items-center justify-center overflow-hidden rounded-xl';

const SHAPE =
  'focus-visible:ring-ring/40 absolute flex size-20 cursor-pointer items-end justify-start rounded-lg p-1.5 text-xs font-medium outline-none transition-[translate,rotate,scale,opacity] duration-200 ease-(--ease-out-strong) focus-visible:ring-[3px] motion-reduce:transition-none';

const PICKED = 'outline-primary outline-2 outline-offset-2';

const STEP = 24;

const TURN = 45;

const GRID = {
  backgroundImage:
    'radial-gradient(color-mix(in oklab,var(--foreground) 14%,transparent) 1px,transparent 1px)',
  backgroundSize: '16px 16px',
};

const SERIES = [
  { value: '1', name: 'First' },
  { value: '2', name: 'Second' },
  { value: '3', name: 'Third' },
  { value: '4', name: 'Fourth' },
];

type Shape = {
  name: string;
  x: number;
  y: number;
  turn: number;
  isFlipped: boolean;
  series: string;
};

const FIRST_SHAPES: readonly Shape[] = [
  { name: 'Base', x: -48, y: 24, turn: 0, isFlipped: false, series: '1' },
  { name: 'Middle', x: 0, y: 0, turn: 0, isFlipped: false, series: '2' },
  { name: 'Top', x: 48, y: -24, turn: 0, isFlipped: false, series: '4' },
];

function flipOf(isFlipped: boolean) {
  if (isFlipped) {
    return -1;
  }
  return 1;
}

function styleOf({ x, y, turn, isFlipped, series }: Shape) {
  return {
    translate: `${x}px ${y}px`,
    rotate: `${turn}deg`,
    scale: `${flipOf(isFlipped)} 1`,
    background: `color-mix(in oklab,var(--series-${series}) 28%,var(--card))`,
  };
}

function swappedOf(shapes: readonly Shape[], place: number, other: number) {
  const next = [...shapes];
  next[place] = shapes[other];
  next[other] = shapes[place];
  return next;
}

export default function Menubar02() {
  const [shapes, setShapes] = useState(FIRST_SHAPES);
  const [picked, setPicked] = useState('Middle');
  const [hasGrid, setHasGrid] = useState(true);
  const place = shapes.findIndex((shape) => shape.name === picked);
  const current = shapes[place];
  const isFront = place === shapes.length - 1;
  const isBack = place === 0;

  function change(next: Partial<Shape>) {
    setShapes(shapes.with(place, { ...current, ...next }));
  }

  return (
    <div className={FRAME}>
      <Menubar
        label='Shape editor'
        className='bg-transparent shadow-none ring-0'
      >
        <MenubarMenu value='arrange' label='Arrange'>
          <MenubarItem
            disabled={isFront}
            onClick={() => setShapes(swappedOf(shapes, place, place + 1))}
          >
            Bring forward
          </MenubarItem>
          <MenubarItem
            disabled={isBack}
            onClick={() => setShapes(swappedOf(shapes, place, place - 1))}
          >
            Send backward
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem onClick={() => change({ x: current.x - STEP })}>
            Move left
          </MenubarItem>
          <MenubarItem onClick={() => change({ x: current.x + STEP })}>
            Move right
          </MenubarItem>
        </MenubarMenu>
        <MenubarMenu value='turn' label='Turn'>
          <MenubarItem onClick={() => change({ turn: current.turn + TURN })}>
            Turn right
            <MenubarShortcut>45 deg</MenubarShortcut>
          </MenubarItem>
          <MenubarItem onClick={() => change({ turn: current.turn - TURN })}>
            Turn left
            <MenubarShortcut>45 deg</MenubarShortcut>
          </MenubarItem>
          <MenubarItem
            onClick={() => change({ isFlipped: !current.isFlipped })}
          >
            Flip
          </MenubarItem>
        </MenubarMenu>
        <MenubarMenu value='colour' label='Colour'>
          <MenubarRadioGroup
            value={current.series}
            onValueChange={(series: string) => change({ series })}
          >
            {SERIES.map(({ value, name }) => (
              <MenubarRadioItem key={value} value={value}>
                <span
                  className='size-3 rounded-full'
                  style={{ background: `var(--series-${value})` }}
                />
                {name}
              </MenubarRadioItem>
            ))}
          </MenubarRadioGroup>
        </MenubarMenu>
        <MenubarMenu value='view' label='View'>
          <MenubarCheckboxItem checked={hasGrid} onCheckedChange={setHasGrid}>
            Dots
          </MenubarCheckboxItem>
          <MenubarSeparator />
          <MenubarItem onClick={() => setShapes(FIRST_SHAPES)}>
            Reset every shape
          </MenubarItem>
        </MenubarMenu>
      </Menubar>
      <div className={BOARD} style={hasGrid ? GRID : undefined}>
        {shapes.map((shape) => {
          const isPicked = shape.name === picked;
          return (
            <button
              key={shape.name}
              type='button'
              aria-pressed={isPicked}
              className={cn(SHAPE, isPicked && PICKED)}
              style={styleOf(shape)}
              onClick={() => setPicked(shape.name)}
            >
              {shape.name}
            </button>
          );
        })}
      </div>
      <p
        aria-live='polite'
        className='text-muted-foreground px-3 py-1.5 text-xs'
      >
        {`${picked}, layer ${place + 1} of ${shapes.length}`}
      </p>
    </div>
  );
}

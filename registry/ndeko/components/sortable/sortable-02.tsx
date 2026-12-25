'use client';

import { useState } from 'react';

import { Button } from '@/registry/ndeko/ui/button';
import { Sortable } from '@/registry/ndeko/ui/sortable';
import { Switch } from '@/registry/ndeko/ui/switch';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-2xl flex-col gap-3 rounded-2xl p-3';

const BAR = 'bg-primary/70 min-w-0 flex-1 origin-bottom rounded-t-xs';

const ADD =
  'hairline-border text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus-visible:ring-ring/25 h-8 cursor-pointer rounded-full border-dashed px-3 text-[13px] transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const TILES = [
  {
    name: 'Bread sold',
    value: '184',
    note: 'loaves today',
    trend: [52, 60, 48, 70, 66, 88, 92],
  },
  {
    name: 'Oven time',
    value: '6 h 40',
    note: 'since 4 am',
    trend: [80, 74, 78, 82, 70, 76, 84],
  },
  {
    name: 'Flour left',
    value: '92 kg',
    note: 'about four days',
    trend: [100, 88, 76, 64, 90, 72, 58],
  },
  {
    name: 'Pre-orders',
    value: '27',
    note: 'for tomorrow',
    trend: [30, 34, 28, 44, 52, 60, 48],
  },
  {
    name: 'Waste',
    value: '3%',
    note: 'of the day before',
    trend: [40, 32, 36, 24, 20, 22, 16],
  },
  {
    name: 'Takings',
    value: '$1,120',
    note: 'illustrative',
    trend: [55, 58, 62, 60, 74, 82, 86],
  },
];

type Tile = (typeof TILES)[number];

const FIRST_TILES = TILES.slice(0, 4);

function hintOf(isEditing: boolean) {
  if (isEditing) {
    return 'Drag a tile by its handle, or focus the handle and press Space, then the arrow keys.';
  }
  return 'Turn on Arrange to move the tiles.';
}

type TileBodyProps = { tile: Tile; onHide?: () => void };

function TileBody({ tile, onHide }: TileBodyProps) {
  return (
    <div className='flex flex-col gap-3 p-3'>
      <div className='flex h-7 items-center justify-between gap-2'>
        <p className='text-muted-foreground truncate text-xs'>{tile.name}</p>
        {onHide && (
          <Button
            variant='ghost'
            size='sm'
            aria-label={`Hide ${tile.name}`}
            onClick={onHide}
          >
            Hide
          </Button>
        )}
      </div>
      <div className='flex items-end justify-between gap-3'>
        <div className='min-w-0'>
          <p className='truncate text-lg font-semibold tabular-nums'>
            {tile.value}
          </p>
          <p className='text-muted-foreground truncate text-xs'>{tile.note}</p>
        </div>
        <div
          aria-hidden='true'
          className='flex h-9 w-16 shrink-0 items-end gap-0.5'
        >
          {tile.trend.map((value, index) => (
            <span key={index} className={BAR} style={{ height: `${value}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Sortable02() {
  const [shown, setShown] = useState(FIRST_TILES);
  const [isEditing, setIsEditing] = useState(true);
  const hidden = TILES.filter((tile) => !shown.includes(tile));
  const hasHidden = hidden.length > 0;

  function hide(tile: Tile) {
    setShown(shown.filter((listed) => listed !== tile));
  }

  return (
    <section aria-label='Bakery overview' className={FRAME}>
      <div className='flex items-center justify-between gap-3 px-1'>
        <h3 className='text-sm font-medium'>Bakery, this morning</h3>
        <label className='flex items-center gap-2 text-[13px]'>
          Arrange
          <Switch checked={isEditing} onCheckedChange={setIsEditing} />
        </label>
      </div>
      {isEditing ? (
        <Sortable
          items={shown}
          layout='grid'
          hasHandle
          aria-label='Tiles'
          className='grid-cols-1 sm:grid-cols-2'
          onReorder={setShown}
          getKey={(tile) => tile.name}
          getLabel={(tile) => tile.name}
          renderItem={(tile) => (
            <TileBody tile={tile} onHide={() => hide(tile)} />
          )}
        />
      ) : (
        <ul className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
          {shown.map((tile) => (
            <li
              key={tile.name}
              className='bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]'
            >
              <TileBody tile={tile} />
            </li>
          ))}
        </ul>
      )}
      {isEditing && hasHidden && (
        <div className='flex flex-wrap gap-2 px-1 transition-opacity duration-150 starting:opacity-0'>
          {hidden.map((tile) => (
            <button
              key={tile.name}
              type='button'
              className={ADD}
              onClick={() => setShown([...shown, tile])}
            >
              {`Add ${tile.name}`}
            </button>
          ))}
        </div>
      )}
      <p className='text-muted-foreground px-1 text-xs'>{hintOf(isEditing)}</p>
    </section>
  );
}

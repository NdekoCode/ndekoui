'use client';

import { useLayoutEffect, useRef, useState } from 'react';

import { ChevronLeftIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { compactOf, signedPercentOf } from '@/registry/ndeko/ui/sparkline';

import { Panel, SIMULATED } from './_parts/panel';

const MAP = 'relative h-80 w-full overflow-hidden rounded-lg @xl:h-96';

const TILE =
  'focus-visible:ring-ring/50 aria-pressed:ring-foreground/60 text-foreground absolute flex cursor-pointer flex-col items-start justify-start overflow-hidden rounded-md p-2 text-start outline-none transition-[left,top,width,height,background-color] duration-300 ease-(--ease-in-out-strong) hover:brightness-95 focus-visible:z-10 focus-visible:ring-[3px] focus-visible:ring-inset aria-pressed:ring-2 aria-pressed:ring-inset motion-reduce:transition-none dark:hover:brightness-110';

const FALLBACK_SIZE = { width: 640, height: 384 };

const GAP = 2;

const SHOWN_AS_ZERO = 0.005;

const FULL_TONE = 4;

const BILLION = 1_000_000_000;

const STEPS = [
  { change: -4, label: '-4%' },
  { change: -2, label: '-2%' },
  { change: 0, label: '0%' },
  { change: 2, label: '+2%' },
  { change: 4, label: '+4%' },
];

type Entry = {
  name: string;
  worth: number;
  change: number;
};

type Company = Entry & {
  sector: string;
};

const SECTORS = [
  'Technology',
  'Health',
  'Industrials',
  'Consumer',
  'Energy',
  'Materials',
];

const COMPANIES: readonly Company[] = [
  { name: 'KAIO', sector: 'Technology', worth: 182, change: 4.97 },
  { name: 'LMRA', sector: 'Technology', worth: 141, change: -1.56 },
  { name: 'ORTL', sector: 'Technology', worth: 96, change: 1.21 },
  { name: 'PXLN', sector: 'Technology', worth: 58, change: 2.84 },
  { name: 'QBTC', sector: 'Technology', worth: 31, change: -3.4 },
  { name: 'SLTA', sector: 'Health', worth: 118, change: 0.42 },
  { name: 'VRDN', sector: 'Health', worth: 74, change: -2.17 },
  { name: 'OMNA', sector: 'Health', worth: 39, change: 1.02 },
  { name: 'HLDN', sector: 'Industrials', worth: 88, change: 1.81 },
  { name: 'TDWL', sector: 'Industrials', worth: 46, change: -0.62 },
  { name: 'CRNE', sector: 'Industrials', worth: 27, change: 0.35 },
  { name: 'FRNW', sector: 'Consumer', worth: 67, change: 0.91 },
  { name: 'BRKN', sector: 'Consumer', worth: 42, change: -1.34 },
  { name: 'PLUM', sector: 'Consumer', worth: 24, change: 3.12 },
  { name: 'NVRA', sector: 'Energy', worth: 61, change: -3.85 },
  { name: 'SOLM', sector: 'Energy', worth: 33, change: 2.26 },
  { name: 'GRDL', sector: 'Energy', worth: 18, change: -0.48 },
  { name: 'QLLN', sector: 'Materials', worth: 29, change: -0.74 },
  { name: 'STNE', sector: 'Materials', worth: 21, change: 0.18 },
  { name: 'CLYM', sector: 'Materials', worth: 12, change: 1.46 },
];

type Tile = {
  entry: Entry;
  left: number;
  top: number;
  width: number;
  height: number;
};

function companiesIn(sector: string) {
  return COMPANIES.filter((company) => company.sector === sector);
}

function sectorEntryOf(sector: string): Entry {
  let worth = 0;
  let weighted = 0;
  for (const company of companiesIn(sector)) {
    worth += company.worth;
    weighted += company.worth * company.change;
  }
  return { name: sector, worth, change: weighted / worth };
}

function entriesOf(sector: string | null): Entry[] {
  if (sector === null) {
    return SECTORS.map(sectorEntryOf);
  }
  return companiesIn(sector);
}

function sumOf(values: readonly number[]) {
  let sum = 0;
  for (const value of values) {
    sum += value;
  }
  return sum;
}

function worstRatioOf(areas: readonly number[], side: number) {
  const thickness = sumOf(areas) / side;
  const ratios = areas.map((area) => {
    const length = area / thickness;
    return Math.max(length / thickness, thickness / length);
  });
  return Math.max(1, ...ratios);
}

function rowLengthOf(areas: readonly number[], side: number) {
  let length = 1;
  while (length < areas.length) {
    const current = worstRatioOf(areas.slice(0, length), side);
    const wider = worstRatioOf(areas.slice(0, length + 1), side);
    if (wider > current) {
      break;
    }
    length += 1;
  }
  return length;
}

function tilesOf(entries: readonly Entry[], width: number, height: number) {
  const sorted = entries.toSorted((one, other) => other.worth - one.worth);
  const total = sumOf(sorted.map((entry) => entry.worth));
  const scale = (width * height) / total;
  const areas = sorted.map((entry) => entry.worth * scale);
  const tiles: Tile[] = [];
  let left = 0;
  let top = 0;
  while (tiles.length < areas.length) {
    const start = tiles.length;
    const roomWidth = Math.max(width - left, 1);
    const roomHeight = Math.max(height - top, 1);
    const isColumn = roomWidth >= roomHeight;
    const side = Math.min(roomWidth, roomHeight);
    const rest = areas.slice(start);
    const row = rest.slice(0, rowLengthOf(rest, side));
    const thickness = sumOf(row) / side;
    let along = 0;
    row.forEach((area, offset) => {
      const entry = sorted[start + offset];
      const extent = area / thickness;
      if (isColumn) {
        const place = { left, top: top + along };
        tiles.push({ entry, ...place, width: thickness, height: extent });
      } else {
        const place = { left: left + along, top };
        tiles.push({ entry, ...place, width: extent, height: thickness });
      }
      along += extent;
    });
    if (isColumn) {
      left += thickness;
    } else {
      top += thickness;
    }
  }
  return tiles;
}

function toneColorOf(change: number) {
  if (Math.abs(change) < SHOWN_AS_ZERO) {
    return 'var(--muted-foreground)';
  }
  if (change < 0) {
    return 'var(--destructive)';
  }
  return 'var(--success)';
}

function toneOf(change: number) {
  const strength = Math.min(Math.abs(change) / FULL_TONE, 1);
  const share = 8 + strength * 38;
  return `color-mix(in oklab, ${toneColorOf(change)} ${share.toFixed(0)}%, var(--card))`;
}

function pixelsOf(value: number) {
  return `${value.toFixed(1)}px`;
}

function tileStyleOf({ entry, left, top, width, height }: Tile) {
  return {
    left: pixelsOf(left),
    top: pixelsOf(top),
    width: pixelsOf(Math.max(width - GAP, 1)),
    height: pixelsOf(Math.max(height - GAP, 1)),
    backgroundColor: toneOf(entry.change),
  };
}

function entryWordsOf({ name, worth, change }: Entry) {
  const worthText = compactOf(worth * BILLION);
  return `${name}, ${signedPercentOf(change)} today, worth $${worthText}`;
}

function hintOf(sector: string | null) {
  if (sector === null) {
    return 'Area is what a company is worth. Open a sector to see inside.';
  }
  return 'Pick a company to read it.';
}

function readingOf(sector: string | null, picked: Entry | null) {
  if (picked) {
    return entryWordsOf(picked);
  }
  return hintOf(sector);
}

type MapTileProps = {
  tile: Tile;
  isPicked: boolean;
  onPress: (entry: Entry) => void;
};

function MapTile({ tile, isPicked, onPress }: MapTileProps) {
  const { entry, width, height } = tile;
  const hasRoomForName = width >= 52 && height >= 32;
  const hasRoomForChange = width >= 60 && height >= 50;

  return (
    <button
      type='button'
      aria-pressed={isPicked || undefined}
      aria-label={entryWordsOf(entry)}
      className={TILE}
      style={tileStyleOf(tile)}
      onClick={() => onPress(entry)}
    >
      {hasRoomForName && (
        <span className='max-w-full truncate text-[13px] leading-4 font-medium'>
          {entry.name}
        </span>
      )}
      {hasRoomForChange && (
        <span className='text-xs tabular-nums'>
          {signedPercentOf(entry.change)}
        </span>
      )}
    </button>
  );
}

export default function Trading19() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(FALLBACK_SIZE);
  const [sector, setSector] = useState<string | null>(null);
  const [picked, setPicked] = useState<Entry | null>(null);
  const tiles = tilesOf(entriesOf(sector), size.width, size.height);

  useLayoutEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(map);
    return () => observer.disconnect();
  }, []);

  const press = (entry: Entry) => {
    if (sector === null) {
      setSector(entry.name);
      return;
    }
    setPicked(entry);
  };

  const leaveSector = () => {
    setPicked(null);
    setSector(null);
  };

  return (
    <Panel
      title={sector ?? 'Market by sector'}
      note={SIMULATED}
      className='max-w-3xl'
      actions={
        sector !== null && (
          <Button variant='outline' size='sm' onClick={leaveSector}>
            <ChevronLeftIcon className='size-3.5' />
            All sectors
          </Button>
        )
      }
    >
      <div className='px-3'>
        <div
          ref={mapRef}
          role='group'
          aria-label='Companies by worth and change'
          className={MAP}
        >
          {tiles.map((tile) => (
            <MapTile
              key={tile.entry.name}
              tile={tile}
              isPicked={picked?.name === tile.entry.name}
              onPress={press}
            />
          ))}
        </div>
      </div>
      <div className='flex flex-wrap items-center justify-between gap-3 px-4 py-3'>
        <p
          aria-live='polite'
          className='text-muted-foreground text-xs tabular-nums'
        >
          {readingOf(sector, picked)}
        </p>
        <ul aria-label='Color scale' className='flex gap-0.5'>
          {STEPS.map(({ change, label }) => (
            <li
              key={label}
              className='flex h-5 w-9 items-center justify-center rounded-sm text-xs tabular-nums'
              style={{ backgroundColor: toneOf(change) }}
            >
              {label}
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  );
}

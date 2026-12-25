'use client';

import { useState } from 'react';

import {
  BookmarkIcon,
  CalendarCheckIcon,
  CheckIcon,
  MapPinIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';

import { Bubble } from './_parts/bubble';
import { ENTER, HINT, PanelCard, WELL } from './_parts/panel';
import { Picture } from './_parts/picture';

const FACT = 'bg-foreground/[0.04] flex flex-col rounded-md px-2 py-1.5';

const PRICE = new Intl.NumberFormat('en-US');

type Home = {
  name: string;
  place: string;
  price: number;
  rooms: number;
  size: number;
  walk: number;
  seed: number;
  reason: string;
};

const HOMES: Home[] = [
  {
    name: 'Harbour loft',
    place: 'Quay Street',
    price: 1_480,
    rooms: 2,
    size: 64,
    walk: 6,
    seed: 11,
    reason: 'Closest to the station',
  },
  {
    name: 'Garden flat',
    place: 'Elm Row',
    price: 1_320,
    rooms: 3,
    size: 71,
    walk: 14,
    seed: 24,
    reason: 'Has the garden you asked for',
  },
  {
    name: 'Top floor studio',
    place: 'Mill Lane',
    price: 990,
    rooms: 1,
    size: 38,
    walk: 9,
    seed: 37,
    reason: 'Well below your limit',
  },
];

type Refine = {
  label: string;
  fits: (home: Home) => boolean;
};

const REFINES: Refine[] = [
  { label: 'Under 1,400', fits: (home) => home.price < 1_400 },
  { label: 'Two rooms or more', fits: (home) => home.rooms >= 2 },
  { label: 'Ten minutes to the station', fits: (home) => home.walk <= 10 },
];

function replyOf(count: number, isRefined: boolean) {
  const homes = countOf(count, 'home');
  if (isRefined) {
    return `That leaves ${homes}.`;
  }
  return `I found ${homes} near the harbour that are free in August.`;
}

function visitsLineOf(count: number) {
  if (count === 0) {
    return 'No visit asked yet';
  }
  const visits = countOf(count, 'visit');
  return `${visits} asked, the agency confirms by email`;
}

function saveLabelOf(name: string, isSaved: boolean) {
  if (isSaved) {
    return `Remove ${name} from saved`;
  }
  return `Save ${name}`;
}

function saveToneOf(isSaved: boolean) {
  if (isSaved) {
    return 'bg-primary text-primary-foreground hover:bg-primary/90';
  }
  return 'bg-card/90 hover:bg-card';
}

function visitVariantOf(isAsked: boolean) {
  if (isAsked) {
    return 'secondary';
  }
  return 'outline';
}

function toggled(names: string[], name: string) {
  if (names.includes(name)) {
    return names.filter((kept) => kept !== name);
  }
  return [...names, name];
}

type HomeCardProps = {
  home: Home;
  isSaved: boolean;
  isAsked: boolean;
  onSave: () => void;
  onVisit: () => void;
};

function HomeCard({ home, isSaved, isAsked, onSave, onVisit }: HomeCardProps) {
  return (
    <article
      className={cn(
        WELL,
        ENTER,
        'flex w-60 shrink-0 snap-start flex-col overflow-hidden'
      )}
    >
      <div className='relative'>
        <Picture
          seed={home.seed}
          label={home.name}
          className='aspect-[16/10] w-full'
        />
        <Button
          size='icon-sm'
          variant='ghost'
          className={cn('absolute top-2 right-2', saveToneOf(isSaved))}
          aria-pressed={isSaved}
          aria-label={saveLabelOf(home.name, isSaved)}
          onClick={onSave}
        >
          <BookmarkIcon />
        </Button>
      </div>
      <div className='flex flex-1 flex-col gap-2.5 p-3'>
        <div>
          <div className='flex items-baseline justify-between gap-2'>
            <h4 className='truncate text-[13px] font-medium'>{home.name}</h4>
            <span className='text-[13px] tabular-nums'>
              ${PRICE.format(home.price)}
            </span>
          </div>
          <p className={cn(HINT, 'flex items-center gap-1')}>
            <MapPinIcon className='size-3' />
            {home.place}
          </p>
        </div>
        <dl className='grid grid-cols-3 gap-1 text-xs'>
          <div className={FACT}>
            <dt className='text-muted-foreground'>Rooms</dt>
            <dd className='font-medium tabular-nums'>{home.rooms}</dd>
          </div>
          <div className={FACT}>
            <dt className='text-muted-foreground'>Size</dt>
            <dd className='font-medium tabular-nums'>{home.size} m²</dd>
          </div>
          <div className={FACT}>
            <dt className='text-muted-foreground'>Station</dt>
            <dd className='font-medium tabular-nums'>{home.walk} min</dd>
          </div>
        </dl>
        <p className='text-xs text-pretty'>{home.reason}</p>
        <Button
          className='mt-auto w-full'
          variant={visitVariantOf(isAsked)}
          aria-pressed={isAsked}
          onClick={onVisit}
        >
          {isAsked && <CheckIcon />}
          {isAsked && 'Visit asked'}
          {!isAsked && <CalendarCheckIcon />}
          {!isAsked && 'Ask for a visit'}
        </Button>
      </div>
    </article>
  );
}

export default function Assistant10() {
  const [refine, setRefine] = useState<Refine | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [asked, setAsked] = useState<string[]>([]);
  const homes = HOMES.filter((home) => !refine || refine.fits(home));
  const isRefined = refine !== null;
  const others = REFINES.filter((option) => option !== refine);

  return (
    <PanelCard
      className='max-w-2xl'
      title='Find a home'
      note='Fictional homes and drawn pictures.'
    >
      <div aria-live='polite' className='flex flex-col gap-3'>
        <Bubble isMine>
          Something near the harbour, free in August, up to 1,500 a month.
        </Bubble>
        {refine && (
          <Bubble key={refine.label} isMine>
            {refine.label}
          </Bubble>
        )}
        <Bubble key={`reply-${refine?.label}`}>
          {replyOf(homes.length, isRefined)}
        </Bubble>
      </div>
      <div
        className='-mx-4 flex snap-x [scroll-padding-inline:1rem] gap-3 overflow-x-auto px-4 pb-1 sm:-mx-5 sm:[scroll-padding-inline:1.25rem] sm:px-5'
        tabIndex={0}
        role='group'
        aria-label='Homes found'
      >
        {homes.map((home) => (
          <HomeCard
            key={home.name}
            home={home}
            isSaved={saved.includes(home.name)}
            isAsked={asked.includes(home.name)}
            onSave={() => setSaved(toggled(saved, home.name))}
            onVisit={() => setAsked(toggled(asked, home.name))}
          />
        ))}
      </div>
      <div className='flex flex-wrap items-center gap-1.5'>
        {isRefined && (
          <Button size='sm' variant='ghost' onClick={() => setRefine(null)}>
            Show all three
          </Button>
        )}
        {others.map((option) => (
          <Button
            key={option.label}
            size='sm'
            variant='outline'
            onClick={() => setRefine(option)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <p aria-live='polite' className={HINT}>
        {saved.length} saved. {visitsLineOf(asked.length)}.
      </p>
    </PanelCard>
  );
}

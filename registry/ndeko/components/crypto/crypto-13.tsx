'use client';

import { useState } from 'react';

import { HeartIcon } from '@/registry/ndeko/lib/icons';
import { meshOf } from '@/registry/ndeko/lib/mesh';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { DetailRow, EmptyNote, Panel } from './_parts/panel';
import { networkOf } from './_parts/wallet';

const ART =
  'mesh-fill hairline-ring block aspect-square w-full ring-black/10 ring-inset';

const HEART =
  'bg-card/85 text-muted-foreground aria-pressed:text-destructive-ink focus-visible:ring-ring/40 absolute end-2 top-2 flex size-7 cursor-pointer items-center justify-center rounded-md outline-none transition-[scale,color] duration-150 focus-visible:ring-[3px] active:scale-90 aria-pressed:[&>svg]:fill-current [&>svg]:size-3.5';

const TILE =
  'group/tile focus-visible:ring-ring/25 flex w-full cursor-pointer flex-col gap-2 rounded-xl text-start outline-none focus-visible:ring-[3px]';

type Trait = {
  name: string;
  value: string;
};

type Piece = {
  id: string;
  name: string;
  collection: string;
  network: string;
  edition: string;
  traits: readonly Trait[];
};

const PIECES: readonly Piece[] = [
  {
    id: 'low-tide',
    name: 'Low tide, study 14',
    collection: 'Shorelines',
    network: 'tarnway',
    edition: '14 of 120',
    traits: [
      { name: 'Light', value: 'Dawn' },
      { name: 'Water', value: 'Still' },
      { name: 'Horizon', value: 'Hidden' },
    ],
  },
  {
    id: 'salt-flat',
    name: 'Salt flat, study 3',
    collection: 'Shorelines',
    network: 'tarnway',
    edition: '3 of 120',
    traits: [
      { name: 'Light', value: 'Noon' },
      { name: 'Water', value: 'None' },
      { name: 'Horizon', value: 'Wide' },
    ],
  },
  {
    id: 'moss',
    name: 'Moss under glass',
    collection: 'Small gardens',
    network: 'veldra',
    edition: '1 of 1',
    traits: [
      { name: 'Season', value: 'Spring' },
      { name: 'Depth', value: 'Shallow' },
      { name: 'Frame', value: 'Oak' },
    ],
  },
  {
    id: 'fern',
    name: 'Fern at night',
    collection: 'Small gardens',
    network: 'veldra',
    edition: '1 of 1',
    traits: [
      { name: 'Season', value: 'Autumn' },
      { name: 'Depth', value: 'Deep' },
      { name: 'Frame', value: 'None' },
    ],
  },
  {
    id: 'kiln',
    name: 'Kiln 0412',
    collection: 'Fired',
    network: 'lumeth',
    edition: '412 of 900',
    traits: [
      { name: 'Glaze', value: 'Ash' },
      { name: 'Heat', value: 'High' },
      { name: 'Crack', value: 'Yes' },
    ],
  },
  {
    id: 'slip',
    name: 'Slip 0077',
    collection: 'Fired',
    network: 'lumeth',
    edition: '77 of 900',
    traits: [
      { name: 'Glaze', value: 'Bone' },
      { name: 'Heat', value: 'Low' },
      { name: 'Crack', value: 'No' },
    ],
  },
];

type View = 'all' | 'loved';

const VIEWS: readonly Segment<View>[] = [
  { value: 'all', label: 'All' },
  { value: 'loved', label: 'Favourites' },
];

function shownPieces(view: View, loved: readonly string[]) {
  if (view === 'all') {
    return PIECES;
  }
  return PIECES.filter((piece) => loved.includes(piece.id));
}

function toggled(loved: readonly string[], id: string) {
  if (loved.includes(id)) {
    return loved.filter((kept) => kept !== id);
  }
  return [...loved, id];
}

function loveLabelOf(isLoved: boolean, name: string) {
  if (isLoved) {
    return `Remove ${name} from favourites`;
  }
  return `Add ${name} to favourites`;
}

type ArtProps = {
  seed: string;
  className: string;
};

function Art({ seed, className }: ArtProps) {
  return (
    <span
      aria-hidden='true'
      data-slot='mesh-tile'
      data-seed={seed}
      style={meshOf(seed)}
      className={cn(ART, className)}
    />
  );
}

type PieceTileProps = {
  piece: Piece;
  isLoved: boolean;
  onOpen: () => void;
  onLove: () => void;
};

function PieceTile({ piece, isLoved, onOpen, onLove }: PieceTileProps) {
  return (
    <li className='relative transition-opacity duration-200 starting:opacity-0'>
      <button type='button' className={TILE} onClick={onOpen}>
        <Art seed={piece.id} className='rounded-lg' />
        <span className='flex min-w-0 flex-col'>
          <span className='truncate text-[13px] font-medium'>{piece.name}</span>
          <span className='text-muted-foreground truncate text-xs'>
            {piece.collection}
          </span>
        </span>
      </button>
      <button
        type='button'
        aria-label={loveLabelOf(isLoved, piece.name)}
        aria-pressed={isLoved}
        className={HEART}
        onClick={onLove}
      >
        <HeartIcon />
      </button>
    </li>
  );
}

type PieceDetailsProps = {
  piece: Piece;
};

function PieceDetails({ piece }: PieceDetailsProps) {
  const network = networkOf(piece.network);

  return (
    <>
      <Art seed={piece.id} className='mt-6 rounded-lg' />
      <DialogHeader>
        <DialogTitle>{piece.name}</DialogTitle>
        <DialogDescription>
          {piece.collection}, edition {piece.edition}
        </DialogDescription>
      </DialogHeader>
      <dl className='grid grid-cols-3 gap-2'>
        {piece.traits.map((trait) => (
          <div
            key={trait.name}
            className='bg-foreground/[0.04] flex min-w-0 flex-col rounded-lg px-2.5 py-2'
          >
            <dt className='text-muted-foreground text-xs'>{trait.name}</dt>
            <dd className='truncate text-[13px] font-medium'>{trait.value}</dd>
          </div>
        ))}
      </dl>
      <DetailRow label='Network'>
        <span className='inline-flex items-center gap-1.5'>
          <TokenMark seed={network.id} size='xs' />
          {network.name}
        </span>
      </DetailRow>
    </>
  );
}

export default function Crypto13() {
  const [view, setView] = useState<View>('all');
  const [loved, setLoved] = useState<readonly string[]>(['moss']);
  const [isOpen, setIsOpen] = useState(false);
  const [opened, setOpened] = useState(PIECES[0]);
  const pieces = shownPieces(view, loved);
  const isEmpty = pieces.length === 0;

  function open(piece: Piece) {
    setOpened(piece);
    setIsOpen(true);
  }

  return (
    <Panel
      title='Collectibles'
      hint={countOf(pieces.length, 'piece')}
      className='@container max-w-2xl'
      action={
        <Segments
          value={view}
          segments={VIEWS}
          label='Pieces shown'
          onValueChange={setView}
        />
      }
    >
      {isEmpty && (
        <EmptyNote
          icon={<HeartIcon />}
          title='No favourite yet'
          hint='Press the heart on a piece to keep it here.'
        >
          <Button
            type='button'
            variant='outline'
            onClick={() => setView('all')}
          >
            See every piece
          </Button>
        </EmptyNote>
      )}
      {!isEmpty && (
        <ul className='grid grid-cols-2 gap-3 @md:grid-cols-3'>
          {pieces.map((piece) => (
            <PieceTile
              key={piece.id}
              piece={piece}
              isLoved={loved.includes(piece.id)}
              onOpen={() => open(piece)}
              onLove={() => setLoved(toggled(loved, piece.id))}
            />
          ))}
        </ul>
      )}
      <Dialog open={isOpen} onOpenChange={(next) => setIsOpen(next)}>
        <DialogContent className='max-w-sm'>
          <PieceDetails piece={opened} />
        </DialogContent>
      </Dialog>
    </Panel>
  );
}

import { countLabel } from '@/lib/site';

import { CategoryTray, type CategoryCell } from './category-tray';
import { ScaledFrame } from './scaled-frame';

export type BundleTile = {
  href: string;
  previewSrc: string;
  name: string;
  count: number;
  singular: string;
  plural: string;
};

function cellOf(tile: BundleTile): CategoryCell {
  return {
    href: tile.href,
    name: tile.name,
    count: countLabel(tile.count, tile.singular, tile.plural),
    picture: (
      <span className='block p-1.5 pb-0'>
        <ScaledFrame src={tile.previewSrc} title={`${tile.name} preview`} />
      </span>
    ),
  };
}

export function BundleTileGrid({ tiles }: { tiles: BundleTile[] }) {
  return <CategoryTray cells={tiles.map(cellOf)} cellsPerRow={3} />;
}

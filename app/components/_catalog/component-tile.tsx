import type { ReactNode } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';

import { PreviewStage } from '@/app/_site/preview-stage';
import { TileHeader, type TitleTag } from '@/app/_site/tile-header';
import { TRAY_CELL } from '@/app/_site/tray';
import { fullPagePathOf } from './component-paths';
import {
  previewWidthOf,
  widthClassOf,
  type PreviewWidth,
} from './preview-widths';
import type { CatalogEntry } from './types';

type TileEntry = Pick<
  CatalogEntry,
  'name' | 'category' | 'title' | 'description'
>;

type ComponentTileProps = {
  entry: TileEntry;
  preview: ReactNode;
  width?: PreviewWidth;
  /** Replaces the catalogue's column span, for a tile placed in another grid. */
  placement?: string;
  /** `h3` when the tile sits under a section that has its own `h2`. */
  titleAs?: TitleTag;
  /** Where the preview opens alone, when that is not the full page of the entry itself. */
  fullPageHref?: string;
  /** The page of an entry that has one, with every example and the props. */
  pageHref?: string;
};

const STAGE_CLASSES: Record<PreviewWidth, string> = {
  compact: 'px-4 py-10',
  wide: 'px-3 py-8 sm:p-8',
  full: 'px-3 py-6 sm:p-6',
};

/** One component in a tray: its header on the grey, its preview in a white cell. */
export function ComponentTile({
  entry,
  preview,
  width = previewWidthOf(entry),
  placement,
  titleAs = 'h2',
  fullPageHref = fullPagePathOf(entry.category, entry.name),
  pageHref,
}: ComponentTileProps) {
  const placementClass = placement ?? widthClassOf(width);

  return (
    <article
      id={entry.name}
      className={cn('flex min-w-0 scroll-mt-20 flex-col', placementClass)}
    >
      <TileHeader
        title={entry.title}
        titleAs={titleAs}
        name={entry.name}
        description={entry.description}
        fullPageHref={fullPageHref}
        pageHref={pageHref}
      />
      <PreviewStage
        className={cn(TRAY_CELL, 'min-h-48 flex-1', STAGE_CLASSES[width])}
      >
        {preview}
      </PreviewStage>
    </article>
  );
}

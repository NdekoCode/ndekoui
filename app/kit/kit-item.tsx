import type { ComponentType } from 'react';

import { PreviewStage } from '@/app/_site/preview-stage';
import { TileHeader } from '@/app/_site/tile-header';
import { TRAY_CELL } from '@/app/_site/tray';
import {
  widthClassOf,
  type PreviewWidth,
} from '@/app/components/_catalog/preview-widths';
import type { RegistryItemDefinition } from '@/registry/items';
import { cn } from '@/registry/ndeko/lib/utils';

import { kitFullPagePathOf } from './kit-paths';

type KitItemProps = {
  item: RegistryItemDefinition;
  width: PreviewWidth;
  Demo: ComponentType;
};

const STAGE_CLASSES: Record<PreviewWidth, string> = {
  compact: 'px-4 py-10',
  wide: 'px-3 py-8 sm:p-8',
  full: 'px-3 py-6 sm:p-8',
};

export function KitItem({ item, width, Demo }: KitItemProps) {
  const fullPagePath = kitFullPagePathOf(item.name);

  return (
    <article
      id={item.name}
      className={cn('flex min-w-0 scroll-mt-32 flex-col', widthClassOf(width))}
    >
      <TileHeader
        title={item.title}
        titleAs='h3'
        name={item.name}
        description={item.description}
        fullPageHref={fullPagePath}
      />
      <PreviewStage
        className={cn(TRAY_CELL, 'min-h-48 flex-1', STAGE_CLASSES[width])}
      >
        <Demo />
      </PreviewStage>
    </article>
  );
}

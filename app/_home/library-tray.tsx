import Link from 'next/link';

import { LIBRARY_SECTIONS, type LibraryKind } from '@/app/_site/navigation';
import { CornerTiles, Tray, TRAY_CELL, TRAY_CELL_LINK } from '@/app/_site/tray';
import { CATALOG_STATS } from '@/lib/catalog-stats';
import { cn } from '@/registry/ndeko/lib/utils';

const NUMBER_FORMAT = new Intl.NumberFormat('en-US');

const COUNTS: Record<LibraryKind, number> = {
  components: CATALOG_STATS.componentVariants,
  blocks: CATALOG_STATS.blocks,
  templates: CATALOG_STATS.templates,
  primitives: CATALOG_STATS.primitives,
};

/** What the library holds, one cell per kind, each with its real count and its way in. */
export function LibraryTray() {
  return (
    <Tray className='sm:grid-cols-2 lg:grid-cols-4'>
      {LIBRARY_SECTIONS.map((section) => (
        <Link
          key={section.kind}
          href={section.href}
          className={cn(
            TRAY_CELL,
            TRAY_CELL_LINK,
            'flex h-44 flex-col justify-between p-5 sm:h-56'
          )}
        >
          <span className='relative flex flex-col gap-0.5'>
            <span className='text-base font-medium'>{section.label}</span>
            <span className='text-muted-foreground text-[13px]'>
              {section.detail}
            </span>
          </span>
          <span className='relative text-4xl font-semibold tracking-[-0.03em] tabular-nums'>
            {NUMBER_FORMAT.format(COUNTS[section.kind])}
          </span>
          <CornerTiles Icon={section.Icon} />
        </Link>
      ))}
    </Tray>
  );
}

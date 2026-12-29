import { cn } from '@/registry/ndeko/lib/utils';

import type { LibrarySection } from './navigation';
import { CornerTiles } from './tray';

const NUMBER_FORMAT = new Intl.NumberFormat('en-US');

/** The look of a library card in a menu; each menu brings its own link element. */
export const LIBRARY_CARD =
  'group bg-foreground/[0.04] hover:bg-foreground/[0.06] data-highlighted:bg-foreground/[0.06] focus-visible:ring-ring/40 relative flex h-28 flex-col overflow-hidden rounded-lg p-3 text-left outline-none transition-colors focus-visible:ring-[3px] sm:h-32';

type LibraryCardBodyProps = {
  section: LibrarySection;
  count: number;
  isCurrent: boolean;
};

export function LibraryCardBody({
  section,
  count,
  isCurrent,
}: LibraryCardBodyProps) {
  return (
    <>
      <span
        className={cn(
          'text-foreground relative text-[13px] font-medium',
          isCurrent && 'text-primary-ink'
        )}
      >
        {section.label}
      </span>
      <span className='text-muted-foreground relative text-xs tabular-nums'>
        {NUMBER_FORMAT.format(count)}
      </span>
      <CornerTiles
        Icon={section.Icon}
        className='right-2 bottom-2 origin-bottom-right scale-[0.8]'
      />
    </>
  );
}

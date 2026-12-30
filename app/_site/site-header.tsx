import { CATALOG_STATS } from '@/lib/catalog-stats';

import { HeaderBar } from './header-bar';
import type { LibraryCounts } from './navigation';

/* Counted here, on the server: the registry index behind these numbers never reaches the browser. */
const LIBRARY_COUNTS: LibraryCounts = {
  primitives: CATALOG_STATS.primitives,
  components: CATALOG_STATS.componentVariants,
  blocks: CATALOG_STATS.blocks,
  templates: CATALOG_STATS.templates,
};

type SiteHeaderProps = {
  /** The home page runs wider than the catalogue, and its header lines up with it. */
  isWide?: boolean;
  /** Shown on the Star button where the page knows it. */
  starCount?: number | null;
};

export function SiteHeader({
  isWide = false,
  starCount = null,
}: SiteHeaderProps) {
  return (
    <HeaderBar counts={LIBRARY_COUNTS} isWide={isWide} starCount={starCount} />
  );
}

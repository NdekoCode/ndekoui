import type { ComponentManifestEntry } from '@/registry/ndeko/components/types';

export type CatalogEntry = ComponentManifestEntry & { category: string };

export type CatalogCategory = {
  slug: string;
  name: string;
  entries: CatalogEntry[];
};

/** A motion component: one installable item with a page of its own. */
export type MotionEntry = {
  /** The folder of its examples in `app/docs`. */
  slug: string;
  /** Its registry name. */
  name: string;
  title: string;
  description: string;
  category: string;
  firstExample: string;
};

export type PublishedCategory = CatalogCategory & {
  motion: MotionEntry[];
};

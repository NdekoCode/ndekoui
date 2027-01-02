import { docsExamples } from '@/app/docs/_generated';
import { registrySummaryOf } from '@/lib/registry-summary';
import { motionItemNameOf } from '@/lib/site';

import { catalog } from '../_generated/catalog';
import {
  MOTION_ONLY_CATEGORIES,
  MOTION_SLUGS_BY_CATEGORY,
} from './motion-categories';
import type { CatalogCategory, MotionEntry, PublishedCategory } from './types';

function motionEntryOf(category: string, slug: string): MotionEntry {
  const examples = docsExamples.filter((example) => example.slug === slug);
  const [firstExample] = examples;
  if (!firstExample) {
    throw new Error(`The motion component ${slug} has no example`);
  }
  const name = motionItemNameOf(slug);
  const summary = registrySummaryOf(name);
  return {
    slug,
    name,
    title: firstExample.pageTitle,
    description: summary?.description ?? '',
    category,
    firstExample: firstExample.example,
  };
}

function withMotion(category: CatalogCategory): PublishedCategory {
  const slugs = MOTION_SLUGS_BY_CATEGORY[category.slug] ?? [];
  const motion = slugs.map((slug) => motionEntryOf(category.slug, slug));
  return { ...category, motion };
}

const MOTION_ONLY: CatalogCategory[] = MOTION_ONLY_CATEGORIES.map(
  (category) => ({ ...category, entries: [] })
);

function bySlug(first: CatalogCategory, second: CatalogCategory) {
  return first.slug.localeCompare(second.slug);
}

const ALL_CATEGORIES = [...catalog, ...MOTION_ONLY].sort(bySlug);

/** Every category a person can open, with its numbered components, then its motion components. */
export const fullCatalog: PublishedCategory[] = ALL_CATEGORIES.map(withMotion);

export const motionEntries: MotionEntry[] = fullCatalog.flatMap(
  (category) => category.motion
);

export function motionEntryNamed(category: string, name: string) {
  return motionEntries.find(
    (entry) => entry.category === category && entry.name === name
  );
}

export function categoryNamed(slug: string) {
  return fullCatalog.find((category) => category.slug === slug);
}

export function componentTotalOf(category: PublishedCategory) {
  return category.entries.length + category.motion.length;
}

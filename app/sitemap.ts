import type { MetadataRoute } from 'next';

import { absoluteUrlOf } from '@/app/_site/seo';
import { groupsOf } from '@/app/blocks/_shared/bundles';
import {
  fullCatalog,
  motionEntries,
} from '@/app/components/_catalog/full-catalog';
import { motionPagePathOf } from '@/app/components/_catalog/motion-categories';
import { NAVIGATION } from '@/app/docs/navigation';

const STATIC_PATHS = [
  '/',
  '/kit',
  '/components',
  '/blocks',
  '/templates',
  '/themes',
  '/mcp/connect',
];

function entryOf(pathname: string): MetadataRoute.Sitemap[number] {
  return { url: absoluteUrlOf(pathname) };
}

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const categoryPaths = fullCatalog.map(
    (category) => `/components/${category.slug}`
  );
  const motionPaths = motionEntries.map((entry) =>
    motionPagePathOf(entry.slug)
  );
  const blockPaths = groupsOf('blocks').map((group) => `/blocks/${group.slug}`);
  const templatePaths = groupsOf('templates').map(
    (group) => `/templates/${group.slug}`
  );
  const docsPaths = NAVIGATION.flatMap((group) =>
    group.children.map((child) => child.href)
  );
  const paths = [
    ...STATIC_PATHS,
    ...categoryPaths,
    ...motionPaths,
    ...blockPaths,
    ...templatePaths,
    ...docsPaths,
  ];
  return paths.map(entryOf);
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { BundleTileGrid } from '@/app/_site/bundle-tiles';
import { JsonLd } from '@/app/_site/json-ld';
import { PageHeading } from '@/app/_site/page-heading';
import { breadcrumbOf, itemListOf, pageMetadataOf } from '@/app/_site/seo';
import { countLabel } from '@/lib/site';
import { Button } from '@/registry/ndeko/ui/button';

import { BundleCard } from './bundle-card';
import { BUNDLE_COPY as COPY } from './bundle-copy';
import { bundleTotalOf } from './bundle-share';
import { groupOf, groupsOf, tilesOf } from './bundles';
import type { BundleKind } from './types';

export function BundleIndexPage({ kind }: { kind: BundleKind }) {
  const copy = COPY[kind];
  const groups = groupsOf(kind);
  const hasGroups = groups.length > 0;
  const total = bundleTotalOf(kind);
  const count = countLabel(total, copy.singular, copy.plural);

  return (
    <div className='flex flex-col gap-12'>
      <PageHeading
        title={copy.title}
        lead={`${count}.`}
        description={copy.lead}
      />
      {!hasGroups && (
        <p className='hairline-border border-foreground/20 text-muted-foreground rounded-xl border-dashed p-6 text-[13px]'>
          The first {copy.plural} are being built. They appear here as soon as
          their manifest is published.
        </p>
      )}
      {hasGroups && <BundleTileGrid tiles={tilesOf(kind, groups)} />}
    </div>
  );
}

function kindNameOf(kind: BundleKind) {
  const plural = COPY[kind].plural;
  const initial = plural.charAt(0).toUpperCase();
  return `${initial}${plural.slice(1)}`;
}

function entryTitlesOf(titles: string[]) {
  return titles.join(', ');
}

/** The tab title, description and canonical address of a group page, named after what it holds. */
export function bundleGroupMetadataOf(
  kind: BundleKind,
  slug: string
): Metadata {
  const copy = COPY[kind];
  const group = groupOf(kind, slug);
  if (!group) {
    return {};
  }
  const count = countLabel(group.entries.length, copy.singular, copy.plural);
  const titles = entryTitlesOf(group.entries.map((entry) => entry.title));
  const subject = group.name.toLowerCase();
  return pageMetadataOf({
    title: `${group.name} ${copy.plural} for React and Tailwind CSS - ndekoui`,
    description: `${count}: ${titles}. Built from ndekoui components, previewed live and installable with the shadcn CLI.`,
    path: `/${kind}/${group.slug}`,
    keywords: [
      `React ${subject} ${copy.singular}`,
      `${subject} ${copy.singular}`,
      `Tailwind CSS ${subject}`,
      `shadcn ${subject}`,
    ],
  });
}

export function BundleGroupPage({
  kind,
  slug,
}: {
  kind: BundleKind;
  slug: string;
}) {
  const copy = COPY[kind];
  const group = groupOf(kind, slug);
  if (!group) {
    notFound();
  }
  const count = countLabel(group.entries.length, copy.singular, copy.plural);
  const groupPath = `/${kind}/${group.slug}`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbOf([
        { name: 'ndekoui', path: '/' },
        { name: kindNameOf(kind), path: `/${kind}` },
        { name: group.name, path: groupPath },
      ]),
      itemListOf(groupPath, group.entries),
    ],
  };

  return (
    <div className='flex flex-col gap-12'>
      <JsonLd data={structuredData} />
      <PageHeading
        title={group.name}
        lead={`${count}.`}
        description='Use each one here, then install it or copy its code.'
        action={
          <Button
            variant='outline'
            className='rounded-full'
            nativeButton={false}
            render={<Link href={`/${kind}`} />}
          >
            {`All ${copy.plural}`}
          </Button>
        }
      />
      {group.entries.map((entry) => (
        <BundleCard key={entry.name} kind={kind} entry={entry} />
      ))}
    </div>
  );
}

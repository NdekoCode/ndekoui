import { groupsOf } from '@/app/blocks/_shared/bundles';
import type { BundleKind } from '@/app/blocks/_shared/types';
import { fullCatalog } from '@/app/components/_catalog/full-catalog';
import { motionPagePathOf } from '@/app/components/_catalog/motion-categories';
import { NAVIGATION } from '@/app/docs/navigation';
import { KIT_GROUPS } from '@/app/kit/kit-groups';
import { chatItems } from '@/registry/chat-items';
import { primitiveItems, type RegistryItemDefinition } from '@/registry/items';

import type { SearchEntry, SearchKind } from './search-types';

const BUNDLE_SEARCH_KINDS: Record<BundleKind, SearchKind> = {
  blocks: 'block',
  templates: 'template',
};

const FINAL_STOP = /\.\s*$/;

function captionOf(sentence: string) {
  const trimmed = sentence.trim();
  return trimmed.replace(FINAL_STOP, '');
}

/** Matches the heading id that `app/kit/kit-group.tsx` gives each group. */
function kitGroupHrefOf(groupId: string) {
  return `/kit#kit-${groupId}`;
}

function itemsByNameOf(items: RegistryItemDefinition[]) {
  const byName = new Map<string, RegistryItemDefinition>();
  for (const item of items) {
    byName.set(item.name, item);
  }
  return byName;
}

function primitiveEntries() {
  const kitItems = [...primitiveItems, ...chatItems];
  const itemsByName = itemsByNameOf(kitItems);
  const entries: SearchEntry[] = [];
  for (const group of KIT_GROUPS) {
    const groupHref = kitGroupHrefOf(group.id);
    for (const unit of group.units) {
      const item = itemsByName.get(unit.name);
      if (!item) {
        continue;
      }
      entries.push({
        kind: 'primitive',
        name: item.name,
        title: item.title,
        group: group.title,
        description: captionOf(item.description),
        href: `/kit#${item.name}`,
        groupHref,
      });
    }
  }
  return entries;
}

function componentEntries() {
  const entries: SearchEntry[] = [];
  for (const category of fullCatalog) {
    const groupHref = `/components/${category.slug}`;
    for (const entry of category.entries) {
      entries.push({
        kind: 'component',
        name: entry.name,
        title: entry.title,
        group: category.name,
        description: captionOf(entry.description),
        href: `${groupHref}#${entry.name}`,
        groupHref,
      });
    }
    for (const entry of category.motion) {
      entries.push({
        kind: 'component',
        name: entry.name,
        title: entry.title,
        group: category.name,
        description: captionOf(entry.description),
        href: motionPagePathOf(entry.slug),
        groupHref,
      });
    }
  }
  return entries;
}

function bundleEntries(bundleKind: BundleKind) {
  const kind = BUNDLE_SEARCH_KINDS[bundleKind];
  const entries: SearchEntry[] = [];
  for (const group of groupsOf(bundleKind)) {
    const groupHref = `/${bundleKind}/${group.slug}`;
    for (const entry of group.entries) {
      entries.push({
        kind,
        name: entry.name,
        title: entry.title,
        group: group.name,
        description: captionOf(entry.description),
        href: `${groupHref}#${entry.name}`,
        groupHref,
      });
    }
  }
  return entries;
}

function guideEntries() {
  const entries: SearchEntry[] = [];
  for (const group of NAVIGATION) {
    for (const guide of group.children) {
      entries.push({
        kind: 'guide',
        name: guide.name.toLowerCase(),
        title: guide.name,
        group: group.name,
        description: guide.description,
        href: guide.href,
      });
    }
  }
  return entries;
}

export function buildSearchIndex() {
  const primitives = primitiveEntries();
  const components = componentEntries();
  const blocks = bundleEntries('blocks');
  const templates = bundleEntries('templates');
  const guides = guideEntries();
  return [...primitives, ...components, ...blocks, ...templates, ...guides];
}

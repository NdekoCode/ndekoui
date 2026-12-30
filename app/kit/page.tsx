import type { Metadata } from 'next';

import { PageHeading } from '@/app/_site/page-heading';
import { pageMetadataOf } from '@/app/_site/seo';
import { CATALOG_STATS } from '@/lib/catalog-stats';
import type { RegistryItemDefinition } from '@/registry/items';

import { KIT_ITEMS } from './kit-catalog';
import { KitGroupSection } from './kit-group';
import { KitGroupNav, type KitGroupLink } from './kit-group-nav';
import { KIT_GROUPS } from './kit-groups';
import type { KitGroup } from './kit-types';
import { ThemeSwitch } from './theme-switch';

export const metadata: Metadata = pageMetadataOf({
  title: 'React UI primitives on Base UI - ndekoui',
  description:
    'The ndekoui primitives live on one page, in light and dark, each with its code and the command that installs it.',
  keywords: [
    'React primitives',
    'Base UI components',
    'accessible React components',
    'headless UI',
  ],
  path: '/kit',
});

function itemsByNameOf(items: RegistryItemDefinition[]) {
  const byName = new Map<string, RegistryItemDefinition>();
  for (const item of items) {
    byName.set(item.name, item);
  }
  return byName;
}

function groupLinkOf(group: KitGroup): KitGroupLink {
  return { id: group.id, title: group.title, count: group.units.length };
}

function shownCountOf(links: KitGroupLink[]) {
  let shown = 0;
  for (const link of links) {
    shown += link.count;
  }
  return shown;
}

const GROUP_LINKS = KIT_GROUPS.map(groupLinkOf);

const SHOWN_COUNT = shownCountOf(GROUP_LINKS);

export default function KitPage() {
  const itemsByName = itemsByNameOf(KIT_ITEMS);

  return (
    <div className='flex flex-col gap-14'>
      <PageHeading
        title='Primitives'
        lead={`${SHOWN_COUNT} of the ${CATALOG_STATS.primitives} primitives, live on Base UI.`}
        description='The others come with the components that use them. Open the code of any of them, and switch the theme to check both.'
        action={<ThemeSwitch />}
      />
      <KitGroupNav groups={GROUP_LINKS} />
      {KIT_GROUPS.map((group) => (
        <KitGroupSection
          key={group.id}
          group={group}
          itemsByName={itemsByName}
        />
      ))}
    </div>
  );
}

import type { Metadata } from 'next';

import { CategoryTray, type CategoryCell } from '@/app/_site/category-tray';
import { GroupHeading, PageHeading } from '@/app/_site/page-heading';
import { pageMetadataOf } from '@/app/_site/seo';
import { CATALOG_STATS, componentCountPhraseOf } from '@/lib/catalog-stats';
import { countLabel } from '@/lib/site';

import { CategoryThumbnail } from './_catalog/category-thumbnail';
import { familyAnchorOf, publishedFamilies } from './_catalog/families';
import { componentTotalOf, fullCatalog } from './_catalog/full-catalog';
import { MotionHighlights } from './_catalog/motion-highlights';
import type { PublishedCategory } from './_catalog/types';

const COMPONENT_PHRASE = componentCountPhraseOf(CATALOG_STATS);

export const metadata: Metadata = pageMetadataOf({
  title: 'React components for Tailwind CSS and shadcn - ndekoui',
  description: `${COMPONENT_PHRASE}, built on the ndekoui primitives and each installable with the shadcn CLI.`,
  keywords: [
    'React UI components',
    'Tailwind CSS UI kit',
    'shadcn components',
    'animated UI components',
  ],
  path: '/components',
});

function cellOf(category: PublishedCategory): CategoryCell {
  return {
    href: `/components/${category.slug}`,
    name: category.name,
    count: countLabel(componentTotalOf(category), 'component', 'components'),
    picture: <CategoryThumbnail slug={category.slug} />,
  };
}

export default function ComponentsIndexPage() {
  const families = publishedFamilies(fullCatalog);
  const hasFamilies = families.length > 0;

  return (
    <div className='flex flex-col gap-14'>
      <PageHeading
        title='Components for the screens you build every week'
        lead={`${COMPONENT_PHRASE}.`}
        description='Compositions built on the primitives and grouped by what they do. Open a category to try them, read their code and copy the command that installs them in your project.'
      />
      {!hasFamilies && (
        <p className='hairline-border border-foreground/20 text-muted-foreground rounded-xl border-dashed p-6 text-[13px]'>
          No category is published yet. Run pnpm registry:build after adding a
          category manifest.
        </p>
      )}
      {families.map((family) => {
        const anchor = familyAnchorOf(family.name);
        const titleId = `${anchor}-title`;
        return (
          <section
            key={family.name}
            id={anchor}
            aria-labelledby={titleId}
            className='flex scroll-mt-24 flex-col gap-6'
          >
            <GroupHeading
              id={titleId}
              title={family.name}
              description={family.description}
            />
            <CategoryTray
              cells={family.categories.map(cellOf)}
              cellsPerRow={4}
            />
          </section>
        );
      })}
      <section
        aria-labelledby='see-them-move-title'
        className='flex flex-col gap-6'
      >
        <GroupHeading
          id='see-them-move-title'
          title='See them move'
          description='Six of the components above, playing in place.'
        />
        <MotionHighlights />
      </section>
    </div>
  );
}

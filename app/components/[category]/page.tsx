import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/app/_site/json-ld';
import { PageHeading } from '@/app/_site/page-heading';
import { breadcrumbOf, itemListOf, pageMetadataOf } from '@/app/_site/seo';
import { Tray, TRAY_CELL } from '@/app/_site/tray';
import { TravellingPill } from '@/app/_site/travelling-pill';
import { countLabel } from '@/lib/site';

import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { CatalogRail } from '../_catalog/catalog-rail';
import { categoryIntroOf } from '../_catalog/category-intros';
import { CategoryList } from '../_catalog/category-list';
import { ComponentPreview } from '../_catalog/component-preview';
import { ComponentTile } from '../_catalog/component-tile';
import { publishedFamilies } from '../_catalog/families';
import { previewWidthOf, withoutHoles } from '../_catalog/preview-widths';
import type { CatalogEntry } from '../_catalog/types';
import { catalog } from '../_generated/catalog';

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

function categoryOf(slug: string) {
  return catalog.find((category) => category.slug === slug);
}

export const dynamicParams = false;

export function generateStaticParams() {
  return catalog.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = categoryOf(slug);
  if (!category) {
    return {};
  }
  const count = countLabel(category.entries.length, 'component', 'components');
  const subject = category.name.toLowerCase();
  return pageMetadataOf({
    title: `${category.name} components for React and Tailwind CSS - ndekoui`,
    description: `${count} of the ${subject} category for React, built on Base UI, motion and Tailwind CSS 4, animated and installable with the shadcn CLI.`,
    path: `/components/${category.slug}`,
    keywords: [
      `React ${subject} component`,
      `${subject} component`,
      `Tailwind CSS ${subject}`,
      `shadcn ${subject}`,
      `animated ${subject}`,
    ],
  });
}

const CATEGORY_LINK =
  'relative inline-flex h-8 shrink-0 items-center rounded-full px-3 text-[13px] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/25 focus-visible:ring-inset aria-[current=page]:font-medium aria-[current=page]:text-foreground';

function unitOf(entry: CatalogEntry) {
  return { entry, width: previewWidthOf(entry) };
}

function ariaCurrentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'page' as const;
  }
  return undefined;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category: slug } = await params;
  const category = categoryOf(slug);
  if (!category) {
    notFound();
  }
  const count = countLabel(category.entries.length, 'component', 'components');
  const families = publishedFamilies(catalog);
  const units = withoutHoles(category.entries.map(unitOf));
  const categoryPath = `/components/${category.slug}`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbOf([
        { name: 'ndekoui', path: '/' },
        { name: 'Components', path: '/components' },
        { name: category.name, path: categoryPath },
      ]),
      itemListOf(categoryPath, category.entries),
    ],
  };

  return (
    <div className='grid gap-10 lg:grid-cols-[12.5rem_minmax(0,1fr)]'>
      <JsonLd data={structuredData} />
      <CatalogRail families={families} currentSlug={category.slug} />
      <div className='flex min-w-0 flex-col gap-8'>
        <PageHeading
          title={category.name}
          lead={`${count}.`}
          description={categoryIntroOf(category.slug)}
        />
        <CategoryList
          name='row'
          aria-label='Categories'
          className='relative -mx-4 flex [scrollbar-width:none] gap-1 overflow-x-auto px-4 md:-mx-6 md:px-6 lg:hidden'
        >
          {catalog.map((item) => {
            const isCurrent = item.slug === category.slug;
            return (
              <Link
                key={item.slug}
                href={`/components/${item.slug}`}
                scroll={false}
                aria-current={ariaCurrentOf(isCurrent)}
                className={CATEGORY_LINK}
              >
                {isCurrent && <TravellingPill layoutId='category-row' />}
                <span className='relative'>{item.name}</span>
              </Link>
            );
          })}
        </CategoryList>
        <Tray className='sm:grid-cols-6'>
          {units.map(({ entry, width }) => (
            <ComponentTile
              key={entry.name}
              entry={entry}
              width={width}
              preview={
                <ComponentPreview category={category.slug} name={entry.name} />
              }
            />
          ))}
          <SuggestComponent categoryName={category.name} />
        </Tray>
      </div>
    </div>
  );
}

const SUGGEST_URL = 'https://github.com/ndekocode/ndekoui/issues/new';

function SuggestComponent({ categoryName }: { categoryName: string }) {
  return (
    <aside
      className={cn(
        TRAY_CELL,
        'col-span-full flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between'
      )}
    >
      <div className='flex flex-col gap-1'>
        <h2 className='text-sm font-semibold'>
          Missing a {categoryName.toLowerCase()} pattern?
        </h2>
        <p className='text-muted-foreground text-[13px]'>
          Describe it in an issue and it joins the list of what comes next.
        </p>
      </div>
      <Button
        variant='outline'
        className='rounded-full'
        nativeButton={false}
        render={<a href={SUGGEST_URL} />}
      >
        Suggest a component
      </Button>
    </aside>
  );
}

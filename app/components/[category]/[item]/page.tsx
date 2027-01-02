import type { MDXContent } from 'mdx/types';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { JsonLd } from '@/app/_site/json-ld';
import { PROSE } from '@/app/_site/prose';
import { breadcrumbOf, pageMetadataOf } from '@/app/_site/seo';
import { CatalogRail } from '@/app/components/_catalog/catalog-rail';
import { publishedFamilies } from '@/app/components/_catalog/families';
import {
  categoryNamed,
  fullCatalog,
  motionEntries,
  motionEntryNamed,
} from '@/app/components/_catalog/full-catalog';
import { motionPagePathOf } from '@/app/components/_catalog/motion-categories';
import { TableOfContents } from '@/components/website/table-of-contents';
import { ArrowLeftIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

type MotionPageProps = {
  params: Promise<{ category: string; item: string }>;
};

type MotionContent = {
  default: MDXContent;
  metadata: { description: string };
};

export const dynamicParams = false;

export function generateStaticParams() {
  return motionEntries.map((entry) => ({
    category: entry.category,
    item: entry.name,
  }));
}

async function contentOf(slug: string): Promise<MotionContent> {
  return import(`@/app/docs/${slug}/content.mdx`);
}

export async function generateMetadata({
  params,
}: MotionPageProps): Promise<Metadata> {
  const { category, item } = await params;
  const entry = motionEntryNamed(category, item);
  if (!entry) {
    return {};
  }
  const { metadata } = await contentOf(entry.slug);
  const subject = entry.title.toLowerCase();
  return pageMetadataOf({
    title: `${entry.title} - ndekoui`,
    description: metadata.description,
    path: motionPagePathOf(entry.slug),
    keywords: [`React ${subject}`, `animated ${subject}`],
  });
}

const BACK_LINK =
  'not-prose text-muted-foreground hover:text-foreground focus-visible:ring-ring/25 -ms-1 mb-5 inline-flex items-center gap-1.5 rounded-md px-1 text-[13px] transition-colors outline-none focus-visible:ring-[3px] [&_svg]:size-3.5';

/** One motion component: its examples, how to install it and its props. */
export default async function MotionPage({ params }: MotionPageProps) {
  const { category: categorySlug, item } = await params;
  const category = categoryNamed(categorySlug);
  const entry = motionEntryNamed(categorySlug, item);
  if (!category || !entry) {
    notFound();
  }
  const { default: Content } = await contentOf(entry.slug);
  const families = publishedFamilies(fullCatalog);
  const categoryPath = `/components/${category.slug}`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumbOf([
        { name: 'ndekoui', path: '/' },
        { name: 'Components', path: '/components' },
        { name: category.name, path: categoryPath },
        { name: entry.title, path: motionPagePathOf(entry.slug) },
      ]),
    ],
  };

  return (
    <div className='grid gap-10 lg:grid-cols-[12.5rem_minmax(0,1fr)]'>
      <JsonLd data={structuredData} />
      <CatalogRail
        families={families}
        currentSlug={category.slug}
        currentItem={entry.name}
      />
      <div className='flex min-w-0 gap-10'>
        <article className={cn(PROSE, 'max-w-full min-w-0 flex-1')}>
          <Link href={categoryPath} className={BACK_LINK}>
            <ArrowLeftIcon />
            {category.name}
          </Link>
          <Content />
        </article>
        <aside className='sticky top-20 hidden max-h-[calc(100dvh-6rem)] w-44 shrink-0 self-start overflow-y-auto xl:block'>
          <TableOfContents />
        </aside>
      </div>
    </div>
  );
}

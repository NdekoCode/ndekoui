import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { previewMetadataOf } from '@/app/_site/seo';
import {
  motionExampleOf,
  motionViewParamsOf,
} from '@/app/components/_catalog/motion-view-params';
import {
  motionAnchorPathOf,
  motionViewPathOf,
} from '@/app/components/_catalog/motion-categories';
import { DocsExamplePreview } from '@/app/docs/docs-example-preview';
import { ItemPresentation } from '@/app/view/_present/item-presentation';
import { registrySummaryOf } from '@/lib/registry-summary';
import { motionItemNameOf } from '@/lib/site';

type MotionViewPageProps = {
  params: Promise<{ category: string; name: string; example: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return motionViewParamsOf();
}

export async function generateMetadata({
  params,
}: MotionViewPageProps): Promise<Metadata> {
  const { category, name, example } = await params;
  const entry = motionExampleOf(category, name, example);
  if (!entry) {
    return {};
  }
  const itemName = motionItemNameOf(entry.slug);
  const summary = registrySummaryOf(itemName);
  const fallback = `${entry.title}, an example of ${entry.pageTitle} from ndekoui.`;
  const description = summary?.description ?? fallback;
  return previewMetadataOf({
    title: `${entry.title} - ${entry.pageTitle} - ndekoui`,
    description,
    path: motionViewPathOf(entry.slug, example),
  });
}

export default async function MotionViewPage({ params }: MotionViewPageProps) {
  const { category, name, example } = await params;
  const entry = motionExampleOf(category, name, example);
  if (!entry) {
    notFound();
  }
  const itemName = motionItemNameOf(entry.slug);
  const backHref = motionAnchorPathOf(entry.slug, entry.anchor);

  return (
    <ItemPresentation
      title={entry.title}
      itemName={itemName}
      backLabel={entry.pageTitle}
      backHref={backHref}
      width='full'
      isReplayable={entry.isReplayable}
    >
      <DocsExamplePreview slug={entry.slug} example={entry.example} />
    </ItemPresentation>
  );
}

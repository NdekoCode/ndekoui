import {
  SHARE_CARD_SIZE,
  SHARE_CARD_TYPE,
  shareCardOf,
} from '@/app/_site/share-card';

import {
  categoryNamed,
  motionEntries,
  motionEntryNamed,
} from '../../_catalog/full-catalog';

type MotionShareImageProps = {
  params: Promise<{ category: string; item: string }>;
};

export const alt =
  'A motion component of ndekoui: its name, its category and what it does.';

export const size = SHARE_CARD_SIZE;

export const contentType = SHARE_CARD_TYPE;

export const dynamicParams = false;

export function generateStaticParams() {
  return motionEntries.map((entry) => ({
    category: entry.category,
    item: entry.name,
  }));
}

export default async function MotionShareImage({
  params,
}: MotionShareImageProps) {
  const { category: categorySlug, item } = await params;
  const category = categoryNamed(categorySlug);
  const entry = motionEntryNamed(categorySlug, item);
  if (!category || !entry) {
    return shareCardOf({
      title: 'Components',
      description: 'React components that animate every change of state.',
    });
  }
  return shareCardOf({
    eyebrow: category.name,
    title: entry.title,
    description: entry.description,
  });
}

import {
  SHARE_CARD_SIZE,
  SHARE_CARD_TYPE,
  shareCardOf,
} from '@/app/_site/share-card';
import {
  motionExampleOf,
  motionViewParamsOf,
} from '@/app/components/_catalog/motion-view-params';
import { registrySummaryOf } from '@/lib/registry-summary';
import { motionItemNameOf } from '@/lib/site';

type MotionExampleShareImageProps = {
  params: Promise<{ category: string; name: string; example: string }>;
};

export const alt =
  'An example of an ndekoui motion component: its name and what it does.';

export const size = SHARE_CARD_SIZE;

export const contentType = SHARE_CARD_TYPE;

export const dynamicParams = false;

export function generateStaticParams() {
  return motionViewParamsOf();
}

function missingCard() {
  return new Response(null, { status: 404 });
}

export default async function MotionExampleShareImage({
  params,
}: MotionExampleShareImageProps) {
  const { category, name, example } = await params;
  const entry = motionExampleOf(category, name, example);
  if (!entry) {
    return missingCard();
  }
  const itemName = motionItemNameOf(entry.slug);
  const summary = registrySummaryOf(itemName);
  const fallback = `An example of ${entry.pageTitle} from ndekoui.`;
  const description = summary?.description ?? fallback;
  return shareCardOf({
    eyebrow: `${entry.pageTitle} \u00b7 ${itemName}`,
    title: entry.title,
    description,
  });
}

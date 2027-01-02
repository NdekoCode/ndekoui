import { docsExamples } from '@/app/docs/_generated';
import { motionItemNameOf } from '@/lib/site';

import { motionCategoryOf } from './motion-categories';

/** Every example of a motion component that has a full page, built ahead with its share card. */
export function motionViewParamsOf() {
  return docsExamples.map((entry) => ({
    category: motionCategoryOf(entry.slug),
    name: motionItemNameOf(entry.slug),
    example: entry.example,
  }));
}

export function motionExampleOf(
  category: string,
  name: string,
  example: string
) {
  return docsExamples.find((entry) => {
    const isInCategory = motionCategoryOf(entry.slug) === category;
    const isOfItem = motionItemNameOf(entry.slug) === name;
    const isNamed = entry.example === example;
    return isInCategory && isOfItem && isNamed;
  });
}

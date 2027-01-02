import { motionItemNameOf } from '@/lib/site';

type NewCategory = {
  slug: string;
  name: string;
};

/** The categories that hold motion components only, in the order of their family. */
export const MOTION_ONLY_CATEGORIES: NewCategory[] = [
  { slug: 'border', name: 'Border' },
  { slug: 'number', name: 'Number' },
  { slug: 'scroll', name: 'Scroll' },
  { slug: 'marquee', name: 'Marquee' },
  { slug: 'image', name: 'Image' },
  { slug: 'cursor', name: 'Cursor' },
  { slug: 'device', name: 'Device' },
  { slug: 'transition', name: 'Transition' },
];

/** Where each motion component sits, by the slug of its folder in `app/docs`, in the order of the tiles. */
export const MOTION_SLUGS_BY_CATEGORY: Record<string, string[]> = {
  accordion: ['accordion', 'disclosure'],
  carousel: ['carousel'],
  dialog: ['dialog', 'morphing-dialog'],
  modal: ['linear-modal'],
  popover: ['morphing-popover'],
  drawer: ['directional-drawer'],
  dock: ['dock', 'magnified-doc'],
  card: [
    'hover-cards',
    'magic-card',
    'spotlight-cards',
    'post-card',
    'swap-grid',
  ],
  sortable: ['reorder-list'],
  tree: ['code-tree-viewer'],
  illustration: ['globe', 'dotted-map', 'orbiting-circles', 'animated-beam'],
  'text-effect': [
    'text-effect',
    'text-loop',
    'text-morph',
    'text-roll',
    'text-scramble',
    'text-shimmer',
    'text-shimmer-wave',
    'text-3d-flip',
    'spinning-text',
    'word-roll',
    'word-rotate',
    'scroll-text',
    'highlighter',
  ],
  effect: ['confetti', 'progressive-blur'],
  border: ['border-beam', 'border-trail', 'shine-border', 'glow-effect'],
  number: ['animated-number', 'motion-number', 'sliding-number'],
  scroll: [
    'horizontal-scroll',
    'scroll-animation',
    'scroll-progress',
    'smooth-scroll',
    'stacking-cards',
    'sticky-scroll',
    'in-view',
  ],
  marquee: [
    'marquee',
    'infinite-slider',
    'scroll-text-marquee',
    'scroll-velocity',
  ],
  image: [
    'image-accordion',
    'image-comparison',
    'image-reveal',
    'image-tabs',
    'image-trail',
    'lens',
    'masonry-grid',
  ],
  cursor: ['cursor', 'magnetic', 'spotlight', 'tilt'],
  device: ['android', 'iphone', 'safari', 'terminal'],
  transition: [
    'transition-panel',
    'animated-group',
    'animated-background',
    'timeline-animation',
    'toolbar-dynamic',
    'toolbar-expandable',
  ],
};

function categoryBySlug() {
  const bySlug = new Map<string, string>();
  for (const [category, slugs] of Object.entries(MOTION_SLUGS_BY_CATEGORY)) {
    for (const slug of slugs) {
      bySlug.set(slug, category);
    }
  }
  return bySlug;
}

const CATEGORY_BY_SLUG = categoryBySlug();

export function motionCategoryOf(slug: string) {
  const category = CATEGORY_BY_SLUG.get(slug);
  if (!category) {
    throw new Error(`The motion component ${slug} has no category`);
  }
  return category;
}

/** The page of a motion component: its examples, its installation and its props. */
export function motionPagePathOf(slug: string) {
  const category = motionCategoryOf(slug);
  const itemName = motionItemNameOf(slug);
  return `/components/${category}/${itemName}`;
}

export function motionAnchorPathOf(slug: string, anchor: string) {
  const pagePath = motionPagePathOf(slug);
  if (!anchor) {
    return pagePath;
  }
  return `${pagePath}#${anchor}`;
}

/** One example alone on a full page. */
export function motionViewPathOf(slug: string, example: string) {
  const pagePath = motionPagePathOf(slug);
  return `/view${pagePath}/${example}`;
}

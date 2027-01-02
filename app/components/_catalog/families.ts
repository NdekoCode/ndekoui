import type { CatalogCategory } from './types';

type CatalogFamily = {
  name: string;
  description: string;
  slugs: string[];
};

export const FAMILIES: CatalogFamily[] = [
  {
    name: 'AI',
    description:
      'Prompts, answers, agents at work and what they ask a person to decide.',
    slugs: [
      'prompt',
      'answer',
      'agent',
      'run',
      'review',
      'voice',
      'ai-studio',
      'assistant',
    ],
  },
  {
    name: 'Accounts',
    description:
      'Signing in, the person signed in, their organisation and who may do what.',
    slugs: ['auth-kit', 'user-menu', 'workspace-switcher'],
  },
  {
    name: 'Finance',
    description:
      'Markets, wallets and payments, with the checks that come before money moves.',
    slugs: ['trading', 'crypto', 'payment'],
  },
  {
    name: 'Media',
    description: 'Players for sound and video, and slides to move through.',
    slugs: ['audio-player', 'video-player', 'carousel'],
  },
  {
    name: 'Create',
    description:
      'Writing, drawing, signing, choosing colours and making avatars.',
    slugs: [
      'emoji-picker',
      'notes',
      'editor',
      'color-picker',
      'avatar-generator',
      'signature',
    ],
  },
  {
    name: 'Planning and layout',
    description: 'Boards, schedules, and things a person moves and resizes.',
    slugs: [
      'data-grid',
      'query-builder',
      'kanban',
      'gantt',
      'sortable',
      'resizable',
    ],
  },
  {
    name: 'Actions',
    description: 'Buttons and the menus they open.',
    slugs: ['button', 'dropdown'],
  },
  {
    name: 'Forms',
    description: 'Every way to type, pick, toggle and upload.',
    slugs: [
      'input',
      'textarea',
      'select',
      'checkbox',
      'radio',
      'switch',
      'slider',
      'calendar-date-picker',
      'file-upload',
      'image-cropper',
      'number-field',
      'phone-input',
      'time-picker',
      'cascader',
      'questionnaire',
      'tags-input',
      'rating',
    ],
  },
  {
    name: 'Overlays',
    description: 'Layers that open above the page.',
    slugs: [
      'dialog',
      'modal',
      'aside',
      'popover',
      'tooltip',
      'drawer',
      'context-menu',
    ],
  },
  {
    name: 'Navigation',
    description: 'Moving between pages, sections and steps.',
    slugs: [
      'command-palette',
      'dock',
      'scrollspy',
      'navbar',
      'breadcrumb',
      'pagination',
      'tabs',
      'stepper',
      'sidebar',
      'menubar',
    ],
  },
  {
    name: 'Data display',
    description: 'Lists, tables, trees, cards and the people in them.',
    slugs: [
      'table',
      'tree',
      'timeline',
      'card',
      'accordion',
      'avatar',
      'badge',
      'event-calendar',
    ],
  },
  {
    name: 'Charts',
    description: 'Charts that say what they show and answer a pointer.',
    slugs: ['chart'],
  },
  {
    name: 'Collaboration',
    description:
      'The work around a task: its sub-tasks, comments, activity and team.',
    slugs: ['trace', 'diff-viewer', 'subtask', 'comment', 'activity', 'teams'],
  },
  {
    name: 'Feedback',
    description: 'Messages about what just happened.',
    slugs: ['alert', 'banner', 'notification', 'loading', 'tour'],
  },
  {
    name: 'Motion and effects',
    description:
      'Living scenes, quiet backgrounds and text that moves, for the site around the product.',
    slugs: [
      'illustration',
      'background',
      'text-effect',
      'effect',
      'border',
      'number',
      'scroll',
      'marquee',
      'image',
      'cursor',
      'device',
      'transition',
    ],
  },
];

export type PublishedFamily<Category extends CatalogCategory> = {
  name: string;
  description: string;
  categories: Category[];
};

function categoryBySlug<Category extends CatalogCategory>(catalog: Category[]) {
  const bySlug = new Map<string, Category>();
  for (const category of catalog) {
    bySlug.set(category.slug, category);
  }
  return bySlug;
}

function isPublished<Category extends CatalogCategory>(
  category: Category | undefined
): category is Category {
  return category !== undefined;
}

export function publishedFamilies<Category extends CatalogCategory>(
  catalog: Category[]
) {
  const bySlug = categoryBySlug(catalog);
  const families: PublishedFamily<Category>[] = [];
  for (const family of FAMILIES) {
    const categories = family.slugs
      .map((slug) => bySlug.get(slug))
      .filter(isPublished<Category>);
    if (categories.length === 0) {
      continue;
    }
    families.push({
      name: family.name,
      description: family.description,
      categories,
    });
  }
  return families;
}

export function familyAnchorOf(name: string) {
  const lowered = name.toLowerCase();
  return lowered.split(' ').join('-');
}

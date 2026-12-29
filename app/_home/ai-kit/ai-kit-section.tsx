import Link from 'next/link';

import {
  familyAnchorOf,
  publishedFamilies,
} from '@/app/components/_catalog/families';
import { catalog } from '@/app/components/_generated/catalog';
import { Tray } from '@/app/_site/tray';
import { countLabel } from '@/lib/site';
import { ArrowRightIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';

import { Reveal } from '../reveal';
import { SectionHeading } from '../section-heading';
import { AiPieces } from './ai-pieces';

const AI_FAMILY = 'AI';

function aiFamilyOf() {
  const families = publishedFamilies(catalog);
  return families.find((family) => family.name === AI_FAMILY);
}

function totalOf(counts: number[]) {
  let total = 0;
  for (const count of counts) {
    total += count;
  }
  return total;
}

const CATEGORY_PILL =
  'text-muted-foreground hover:bg-card hover:text-foreground focus-visible:ring-ring/25 inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium outline-none transition-colors focus-visible:ring-[3px]';

export function AiKitSection({ className }: { className: string }) {
  const family = aiFamilyOf();
  if (!family) {
    return null;
  }
  const counts = family.categories.map((category) => category.entries.length);
  const total = totalOf(counts);
  const anchor = familyAnchorOf(AI_FAMILY);

  return (
    <section aria-labelledby='ai-kit-title' className={className}>
      <SectionHeading
        className='px-5'
        id='ai-kit-title'
        title='The parts of an AI product people touch'
        lead={`${countLabel(total, 'AI component', 'AI components')}, as you install them.`}
        description='Each one plays its own demo.'
        action={
          <Button
            variant='outline'
            className='rounded-full'
            nativeButton={false}
            render={<Link href={`/components#${anchor}`} />}
          >
            Browse the AI kit
            <ArrowRightIcon />
          </Button>
        }
      />
      <Reveal isLarge>
        <Tray>
          <nav aria-label='AI categories' className='flex flex-wrap p-0.5'>
            {family.categories.map((category) => (
              <Link
                key={category.slug}
                href={`/components/${category.slug}`}
                className={CATEGORY_PILL}
              >
                {category.name}
                <span className='tabular-nums opacity-70'>
                  {category.entries.length}
                </span>
              </Link>
            ))}
          </nav>
          <AiPieces />
        </Tray>
      </Reveal>
    </section>
  );
}

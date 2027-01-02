import Link from 'next/link';
import type { ReactNode } from 'react';

import { AnimatedTabsHover } from '@/app/docs/animated-background/animated-tabs-hover';
import { SlidingNumberWithSlider } from '@/app/docs/sliding-number/sliding-slider';
import { TextLoopBasic } from '@/app/docs/text-loop/text-loop-basic';
import { TextMorphButton } from '@/app/docs/text-morph/text-morph-button';
import { TextShimmerBasic } from '@/app/docs/text-shimmer/text-shimmer-basic';
import { WordRotateTips } from '@/app/docs/word-rotate/word-rotate-tips';
import { Tray, TrayCell } from '@/app/_site/tray';
import { ArrowRightIcon } from '@/registry/ndeko/lib/icons';

import { motionPagePathOf } from './motion-categories';

type Highlight = {
  slug: string;
  name: string;
  motion: string;
  demo: ReactNode;
};

const HIGHLIGHTS: Highlight[] = [
  {
    slug: 'text-morph',
    name: 'Text Morph',
    motion: 'Shared letters slide to the next word',
    demo: <TextMorphButton />,
  },
  {
    slug: 'animated-background',
    name: 'Animated Background',
    motion: 'The surface follows the pointer',
    demo: <AnimatedTabsHover />,
  },
  {
    slug: 'sliding-number',
    name: 'Sliding Number',
    motion: 'Each digit rolls to its new value',
    demo: <SlidingNumberWithSlider />,
  },
  {
    slug: 'word-rotate',
    name: 'Word Rotate',
    motion: 'One line gives way to the next',
    demo: <WordRotateTips />,
  },
  {
    slug: 'text-loop',
    name: 'Text Loop',
    motion: 'Short phrases take turns',
    demo: <TextLoopBasic />,
  },
  {
    slug: 'text-shimmer',
    name: 'Text Shimmer',
    motion: 'Light crosses the words while you wait',
    demo: <TextShimmerBasic />,
  },
];

/** Six motion components as they install, playing in place, each with the way to its page. */
export function MotionHighlights() {
  return (
    <Tray className='sm:grid-cols-2 lg:grid-cols-3'>
      {HIGHLIGHTS.map((highlight) => (
        <TrayCell key={highlight.slug} className='flex flex-col p-5'>
          <Link
            href={motionPagePathOf(highlight.slug)}
            className='group focus-visible:ring-ring/25 flex w-fit items-center gap-1 rounded-md text-base font-medium outline-none focus-visible:ring-[3px]'
          >
            {highlight.name}
            <ArrowRightIcon className='text-muted-foreground size-3.5 transition-transform duration-150 group-hover:translate-x-0.5' />
          </Link>
          <p className='text-muted-foreground text-[13px]'>
            {highlight.motion}
          </p>
          <div className='flex h-36 items-center justify-center'>
            {highlight.demo}
          </div>
        </TrayCell>
      ))}
    </Tray>
  );
}

import Link from 'next/link';

import { ArrowRightIcon } from '@/registry/ndeko/lib/icons';

/** One line of news above the header, on the home page only. */
export function AnnouncementBar() {
  return (
    <div className='bg-foreground/[0.03] relative z-50 shadow-[0_1px_0_var(--border)]'>
      <p className='text-muted-foreground mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 py-2 text-center text-[13px]'>
        <span>
          <span className='text-foreground font-medium'>New: the AI kit. </span>
          <span className='max-sm:hidden'>
            Prompts, answers, agents, runs and reviews.
          </span>
        </span>
        <Link
          href='/components#ai'
          className='text-foreground focus-visible:ring-ring/50 inline-flex items-center gap-1 rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-[3px]'
        >
          See the AI kit
          <ArrowRightIcon className='size-3.5' />
        </Link>
      </p>
    </div>
  );
}

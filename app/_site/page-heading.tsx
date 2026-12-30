import type { ReactNode } from 'react';

import { SECTION_TITLE, TwoTone } from '@/app/_home/section-heading';

type PageHeadingProps = {
  title: ReactNode;
  lead: string;
  description: ReactNode;
  action?: ReactNode;
};

/** The title of a page and one two-tone sentence, in line with the text inside the tray under them. It stays still. */
export function PageHeading({
  title,
  lead,
  description,
  action,
}: PageHeadingProps) {
  return (
    <header className='flex flex-wrap items-end justify-between gap-x-10 gap-y-6 px-5'>
      <div className='flex max-w-2xl flex-col gap-3'>
        <h1 className={SECTION_TITLE}>{title}</h1>
        <TwoTone lead={lead}>{description}</TwoTone>
      </div>
      {action}
    </header>
  );
}

type GroupHeadingProps = {
  id: string;
  title: string;
  description: string;
};

/** The title of a group inside a page, one step under the title of the page. */
export function GroupHeading({ id, title, description }: GroupHeadingProps) {
  return (
    <div className='flex max-w-2xl flex-col gap-1 px-5'>
      <h2
        id={id}
        className='scroll-mt-36 text-xl font-semibold tracking-[-0.02em] sm:text-2xl'
      >
        {title}
      </h2>
      <p className='text-muted-foreground text-sm text-pretty'>{description}</p>
    </div>
  );
}

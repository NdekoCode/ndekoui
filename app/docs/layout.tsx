import { SiteHeader } from '@/app/_site/site-header';
import { ScrollArea } from '@/components/website/scroll-area';
import { TableOfContents } from '@/components/website/table-of-contents';
import { SYSTEM_FONT_CLASS } from '@/lib/site';
import { cn } from '@/lib/utils';

import { NavigationDesktop, NavigationMobile } from './docs-navigation';

/** The type scale of the site, on text written in Markdown: a page title, then its first sentence as the lead. */
const PROSE = [
  'prose prose-zinc dark:prose-invert prose-strong:font-medium',
  'prose-h1:mb-3 prose-h1:scroll-m-20 prose-h1:text-[1.75rem] prose-h1:leading-[1.12] prose-h1:font-semibold prose-h1:tracking-[-0.03em] sm:prose-h1:text-4xl',
  '[&>h1+p]:text-muted-foreground [&>h1+p]:mt-0 [&>h1+p]:text-base sm:[&>h1+p]:text-lg sm:[&>h1+p]:leading-[1.5]',
  'prose-h2:mt-14 prose-h2:scroll-m-20 prose-h2:text-xl prose-h2:font-semibold prose-h2:tracking-[-0.02em] sm:prose-h2:text-2xl',
  'prose-h3:scroll-m-20 prose-h3:text-base prose-h3:font-medium prose-h4:scroll-m-20 prose-h5:scroll-m-20 prose-h6:scroll-m-20',
  'prose-code:bg-foreground/[0.06] prose-code:rounded-sm prose-code:px-1 prose-code:py-0.5 prose-code:font-normal prose-code:before:content-none prose-code:after:content-none',
  'prose-table:block prose-table:overflow-y-auto',
].join(' ');

export default function ComponentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${SYSTEM_FONT_CLASS} bg-background text-foreground min-h-screen antialiased`}
    >
      <SiteHeader isWide />
      <div className='mx-auto flex w-full max-w-7xl flex-col items-start px-4 md:flex-row md:gap-12 md:px-8'>
        <NavigationDesktop />
        <NavigationMobile />
        <main
          className={cn(
            PROSE,
            'max-w-full min-w-0 flex-1 pt-8 pb-16 max-md:w-full lg:pt-12 xl:max-w-2xl'
          )}
        >
          {children}
        </main>
        <aside className='sticky top-16 ms-auto hidden h-[calc(100dvh-4rem)] w-[220px] shrink-0 pt-8 lg:pt-12 xl:block'>
          <ScrollArea className='h-full w-full'>
            <TableOfContents />
          </ScrollArea>
        </aside>
      </div>
    </div>
  );
}

import { PROSE } from '@/app/_site/prose';
import { SiteHeader } from '@/app/_site/site-header';
import { ScrollArea } from '@/components/website/scroll-area';
import { TableOfContents } from '@/components/website/table-of-contents';
import { SYSTEM_FONT_CLASS } from '@/lib/site';
import { cn } from '@/lib/utils';

import { NavigationDesktop, NavigationMobile } from './docs-navigation';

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

import Link from 'next/link';

import { BookOpenIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/registry/ndeko/ui/tooltip';

import { CodeDialog } from './code-dialog';
import { FullPageButton } from './full-page-button';

export type TitleTag = 'h2' | 'h3';

type TileHeaderProps = {
  title: string;
  name: string;
  description: string;
  /** `h3` when the tile sits under a section that has its own `h2`. */
  titleAs?: TitleTag;
  /** Where the item opens alone on a page of its own, in a new tab. */
  fullPageHref?: string;
  /** The page of an item that has one, with every example and the props. */
  pageHref?: string;
};

/** Sits on the line of the item name, where there is room, and leaves that line as tall as it was. */
const FULL_PAGE_BUTTON = 'text-muted-foreground -my-1 size-6';

type ItemPageButtonProps = {
  href: string;
  title: string;
};

/** The way to the page of an item. Where the header is short of room it keeps its icon only, named by its tooltip. */
function ItemPageButton({ href, title }: ItemPageButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant='ghost'
            size='sm'
            nativeButton={false}
            render={<Link href={href} />}
            aria-label={`Examples and props of ${title}`}
            className='text-muted-foreground hover:text-foreground -me-2 shrink-0'
          />
        }
      >
        <BookOpenIcon />
        <span className='hidden @md/tile-header:inline'>
          Examples and props
        </span>
      </TooltipTrigger>
      <TooltipContent>Examples and props</TooltipContent>
    </Tooltip>
  );
}

export function TileHeader({
  title,
  name,
  description,
  titleAs: Title = 'h2',
  fullPageHref,
  pageHref,
}: TileHeaderProps) {
  return (
    <header className='@container/tile-header flex items-center gap-3 py-1.5 ps-3.5 pe-0.5'>
      <div className='flex min-w-0 flex-1 flex-col'>
        <Title className='truncate text-[13px] font-medium'>{title}</Title>
        <div className='flex min-w-0 items-center gap-0.5'>
          <p className='text-muted-foreground truncate font-mono text-[11px]'>
            {name}
          </p>
          {fullPageHref && (
            <FullPageButton
              href={fullPageHref}
              title={title}
              className={FULL_PAGE_BUTTON}
            />
          )}
        </div>
      </div>
      {pageHref && <ItemPageButton href={pageHref} title={title} />}
      <CodeDialog
        title={title}
        description={description}
        itemName={name}
        pageHref={pageHref}
      />
    </header>
  );
}

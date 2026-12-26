import { NavigationMenu } from '@base-ui/react/navigation-menu';

import { ArrowRightIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import { INKS, ON_PHOTO } from './mega-inks';
import type {
  MenuCard,
  MenuColumn,
  MenuLink,
  MenuPhoto,
  NavLink,
} from './mega-model';

const LINK =
  'flex items-center gap-2 rounded-md text-sm outline-none transition-[color,background-color,box-shadow] focus-visible:ring-3 focus-visible:ring-ring/50';

const LINK_GROUND =
  'hover:bg-foreground/5 focus:bg-foreground/5 dark:hover:bg-foreground/12 dark:focus:bg-foreground/12';

const WORD_LINK = cn(
  LINK,
  LINK_GROUND,
  'px-2.5 py-2 text-muted-foreground hover:text-foreground'
);

function CardPhoto({ src, position }: MenuPhoto) {
  return (
    <div className='absolute inset-x-0 top-12 bottom-0 isolate -z-10 overflow-hidden'>
      {/* eslint-disable-next-line @next/next/no-img-element -- registry items land in any React app, where next/image may not exist */}
      <img
        src={src}
        alt=''
        style={{ objectPosition: position }}
        className='absolute inset-0 size-full object-cover'
      />
      <div className='absolute inset-x-0 top-0 h-28 bg-linear-to-b from-(--night) to-transparent' />
    </div>
  );
}

function groundOf({ ink = 'tint', photo }: MenuCard) {
  if (photo) {
    return ON_PHOTO;
  }
  return INKS[ink];
}

function CardLink({ card }: { card: MenuCard }) {
  return (
    <NavigationMenu.Link
      closeOnClick
      href={card.href}
      className={cn(LINK, 'group/card flex-1 items-stretch rounded-lg')}
    >
      <div
        className={cn(
          'relative isolate flex min-h-60 w-full flex-col overflow-hidden rounded-lg',
          groundOf(card)
        )}
      >
        {card.photo && <CardPhoto {...card.photo} />}
        <div className='p-4 pb-0'>
          <p className='text-base font-medium'>
            {card.label}
            <ArrowRightIcon
              strokeWidth={1.5}
              className='ml-1.5 inline size-4 align-[-0.15em] transition-transform group-hover/card:translate-x-0.5'
            />
          </p>
          <p className='mt-1 text-[13px]/5 text-pretty text-(--ink-muted)'>
            {card.line}
          </p>
        </div>
        <div aria-hidden='true' className='mt-auto px-4 pt-4'>
          {card.picture}
        </div>
      </div>
    </NavigationMenu.Link>
  );
}

function PageLink({ link }: { link: MenuLink }) {
  const { icon: LinkIcon } = link;
  if (LinkIcon === undefined) {
    return (
      <NavigationMenu.Link closeOnClick href={link.href} className={WORD_LINK}>
        {link.label}
      </NavigationMenu.Link>
    );
  }
  return (
    <NavigationMenu.Link
      closeOnClick
      href={link.href}
      className={cn(LINK, LINK_GROUND, 'items-start gap-3 p-2.5')}
    >
      <LinkIcon
        strokeWidth={1.5}
        className='text-muted-foreground mt-0.5 size-4 shrink-0'
      />
      <span className='flex flex-col gap-0.5'>
        <span className='font-medium'>{link.label}</span>
        <span className='text-muted-foreground text-xs'>{link.line}</span>
      </span>
    </NavigationMenu.Link>
  );
}

function MoreLink({ link }: { link: NavLink }) {
  return (
    <NavigationMenu.Link
      closeOnClick
      href={link.href}
      className={cn(WORD_LINK, 'text-foreground font-medium')}
    >
      {link.label}
      <ArrowRightIcon strokeWidth={1.5} className='size-4' />
    </NavigationMenu.Link>
  );
}

function Column({ card, links = [], more }: MenuColumn) {
  return (
    <ul className={cn('flex flex-col', card && 'gap-1')}>
      {card && (
        <li className='flex flex-1'>
          <CardLink card={card} />
        </li>
      )}
      {links.map((link) => (
        <li key={link.label}>
          <PageLink link={link} />
        </li>
      ))}
      {more && (
        <li>
          <MoreLink link={more} />
        </li>
      )}
    </ul>
  );
}

function keyOf({ card, links = [] }: MenuColumn) {
  return card?.label ?? links[0]?.label;
}

/** Four columns in every panel, so going from one menu to the next moves nothing. */
export function MegaPanel({ columns }: { columns: MenuColumn[] }) {
  return (
    <div className='grid grid-cols-4 gap-2 *:min-w-0'>
      {columns.map((column) => (
        <Column key={keyOf(column)} {...column} />
      ))}
    </div>
  );
}

import type { MegaMenuEntry, NavLink } from './mega-model';
import { pagesOf } from './mega-model';

type DrawerLinksProps = { links: NavLink[]; onFollow: () => void };

function DrawerLinks({ links, onFollow }: DrawerLinksProps) {
  return (
    <ul>
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            onClick={onFollow}
            className='text-muted-foreground hover:text-accent-foreground focus-visible:outline-ring -mx-2 flex min-h-11 items-center rounded-lg px-2 text-base duration-150 focus-visible:outline-2 focus-visible:outline-offset-2'
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

type MegaDrawerProps = {
  menus: MegaMenuEntry[];
  links: NavLink[];
  onFollow: () => void;
};

/** The menus of the bar as one list, for a phone. */
export function MegaDrawer({ menus, links, onFollow }: MegaDrawerProps) {
  return (
    <div className='w-full lg:hidden'>
      {menus.map((menu) => (
        <div key={menu.label} className='mb-5'>
          <p className='text-muted-foreground mb-1 text-xs font-medium'>
            {menu.label}
          </p>
          <DrawerLinks links={pagesOf(menu)} onFollow={onFollow} />
        </div>
      ))}
      <DrawerLinks links={links} onFollow={onFollow} />
    </div>
  );
}

import type { Icon } from '@/registry/ndeko/lib/icons';

import type { Ink } from './mega-inks';

export type NavLink = { label: string; href: string };

/** With an icon and a line the link takes two lines; without them it is a word under a card. */
export type MenuLink = NavLink & { icon?: Icon; line?: string };

export type MenuPhoto = {
  src: string;
  /** Any CSS `object-position`. */
  position?: string;
};

export type MenuCard = NavLink & {
  line: string;
  picture: React.ReactNode;
  ink?: Ink;
  /** Fills the card behind its words, on a dark ground of its own: `ink` is not read. */
  photo?: MenuPhoto;
};

export type MenuColumn = {
  card?: MenuCard;
  links?: MenuLink[];
  /** A last link with an arrow. The phone drawer leaves it out. */
  more?: NavLink;
};

export type MegaMenuEntry = { label: string; columns: MenuColumn[] };

export type HeaderActions = {
  secondary: NavLink;
  primary: NavLink;
  /** Takes the place of the two others once the page has scrolled. */
  scrolled: NavLink;
};

function linksOfColumn(column: MenuColumn): NavLink[] {
  const links = column.links ?? [];
  if (column.card === undefined) {
    return links;
  }
  return [column.card, ...links];
}

/** The pages of a menu as one plain list, for the phone drawer. */
export function pagesOf(menu: MegaMenuEntry) {
  return menu.columns.flatMap(linksOfColumn);
}

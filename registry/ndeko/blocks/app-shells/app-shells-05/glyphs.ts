import { createElement } from 'react';

import {
  BookOpenIcon,
  FileTextIcon,
  HomeIcon,
  SettingsIcon,
  ShoppingBagIcon,
  TruckIcon,
  UsersRoundIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';

const PAGE_ICONS: Partial<Record<string, Icon>> = {
  home: HomeIcon,
  recipes: BookOpenIcon,
  suppliers: TruckIcon,
  team: UsersRoundIcon,
  orders: ShoppingBagIcon,
  settings: SettingsIcon,
};

type PageIconProps = {
  id: string;
};

export function PageIcon({ id }: PageIconProps) {
  const glyph = PAGE_ICONS[id] ?? FileTextIcon;
  return createElement(glyph);
}

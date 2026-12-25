import {
  BookIcon,
  ClockIcon,
  CoffeeIcon,
  FireIcon,
  ImageIcon,
  LeafIcon,
  LightbulbIcon,
  PackageIcon,
  ScissorsIcon,
  ShoppingBagIcon,
  TagIcon,
  UmbrellaIcon,
  UsersIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';

import type { ProductKind } from './data';
import type { Page } from './model';

export const PRODUCT_ICONS: Record<ProductKind, Icon> = {
  mug: CoffeeIcon,
  notebook: BookIcon,
  planter: LeafIcon,
  candle: FireIcon,
  lamp: LightbulbIcon,
  tote: ShoppingBagIcon,
  umbrella: UmbrellaIcon,
  shears: ScissorsIcon,
  print: ImageIcon,
  clock: ClockIcon,
};

export const PAGE_ICONS: Record<Page, Icon> = {
  Orders: PackageIcon,
  Products: TagIcon,
  Customers: UsersIcon,
};

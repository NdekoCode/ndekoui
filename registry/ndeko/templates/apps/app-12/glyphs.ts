import {
  ArrowLeftRightIcon,
  BanknoteIcon,
  CoffeeIcon,
  HeartIcon,
  HouseIcon,
  RepeatIcon,
  RouteIcon,
  ShoppingCartIcon,
  TicketIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';

import type { Category } from './model';

export const CATEGORY_ICONS: Record<Category, Icon> = {
  Groceries: ShoppingCartIcon,
  'Home and bills': HouseIcon,
  'Eating out': CoffeeIcon,
  Transport: RouteIcon,
  Health: HeartIcon,
  'Fun and gifts': TicketIcon,
  Subscriptions: RepeatIcon,
  Income: BanknoteIcon,
  Transfer: ArrowLeftRightIcon,
};

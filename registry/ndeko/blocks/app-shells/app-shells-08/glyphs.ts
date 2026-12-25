import {
  CalendarIcon,
  FolderIcon,
  HomeIcon,
  UsersRoundIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';

import type { Page } from './data';

export const PAGE_ICONS: Record<Page, Icon> = {
  today: HomeIcon,
  projects: FolderIcon,
  calendar: CalendarIcon,
  people: UsersRoundIcon,
};

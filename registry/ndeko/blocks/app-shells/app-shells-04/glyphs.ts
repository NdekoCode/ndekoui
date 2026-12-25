import {
  ArchiveIcon,
  CalendarIcon,
  ChartBarIcon,
  ChartLineIcon,
  CircleCheckIcon,
  HourglassIcon,
  InboxIcon,
  TimerIcon,
  UserRoundIcon,
  UsersRoundIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';

import type { Area, View } from './model';

export const AREA_ICONS: Record<Area, Icon> = {
  inbox: InboxIcon,
  customers: UsersRoundIcon,
  reports: ChartBarIcon,
};

export const VIEW_ICONS: Record<View, Icon> = {
  unassigned: ArchiveIcon,
  mine: UserRoundIcon,
  waiting: HourglassIcon,
  solved: CircleCheckIcon,
  active: UsersRoundIcon,
  trials: TimerIcon,
  renewals: CalendarIcon,
  weekly: ChartBarIcon,
  monthly: ChartLineIcon,
};

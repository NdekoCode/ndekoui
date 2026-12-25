import {
  BookOpenIcon,
  CloudIcon,
  CoffeeIcon,
  LeafIcon,
  MonitorIcon,
  MoonIcon,
  MotionIcon,
  RouteIcon,
  SmileIcon,
  SunIcon,
} from '@/registry/ndeko/lib/icons';

import type { HabitKind, Mood } from './model';

const HABIT_ICONS = {
  water: CoffeeIcon,
  walk: RouteIcon,
  read: BookOpenIcon,
  stretch: MotionIcon,
  screens: MonitorIcon,
};

const MOOD_ICONS = {
  Bright: SunIcon,
  Good: SmileIcon,
  Calm: LeafIcon,
  Low: CloudIcon,
  Tired: MoonIcon,
};

type HabitGlyphProps = {
  kind: HabitKind;
};

export function HabitGlyph({ kind }: HabitGlyphProps) {
  const Icon = HABIT_ICONS[kind];
  return <Icon />;
}

type MoodGlyphProps = {
  mood: Mood;
};

export function MoodGlyph({ mood }: MoodGlyphProps) {
  const Icon = MOOD_ICONS[mood];
  return <Icon />;
}

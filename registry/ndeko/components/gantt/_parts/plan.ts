export const ZOOMS = ['Day', 'Week', 'Month'] as const;

export type Zoom = (typeof ZOOMS)[number];

export const DAY_WIDTHS: Record<Zoom, number> = {
  Day: 38,
  Week: 13,
  Month: 5,
};

export type Plan = {
  id: string;
  name: string;
  color: string;
  start: number;
  length: number;
  progress: number;
  who?: string;
  isMilestone?: boolean;
  after?: readonly string[];
};

export type Tick = {
  day: number;
  length: number;
  label: string;
  number?: number;
};

const DAY_MS = 86_400_000;

const DAY_AND_MONTH = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});

const MONTH = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  timeZone: 'UTC',
});

const WEEKDAY = new Intl.DateTimeFormat('en-GB', {
  weekday: 'narrow',
  timeZone: 'UTC',
});

function dateAt(firstDay: string, day: number) {
  return new Date(Date.parse(firstDay) + day * DAY_MS);
}

export function endOf(plan: Plan) {
  return plan.start + plan.length;
}

export function moved(plan: Plan, by: number, days: number): Plan {
  const latest = Math.max(days - plan.length, 0);
  const start = Math.min(Math.max(plan.start + by, 0), latest);
  return { ...plan, start };
}

export function stretched(plan: Plan, by: number, days: number): Plan {
  const longest = Math.max(days - plan.start, 1);
  const length = Math.min(Math.max(plan.length + by, 1), longest);
  return { ...plan, length };
}

export function isSamePlan(plan: Plan, other: Plan) {
  return plan.start === other.start && plan.length === other.length;
}

export function dayText(firstDay: string, day: number) {
  return DAY_AND_MONTH.format(dateAt(firstDay, day));
}

export function spanText(firstDay: string, plan: Plan) {
  const from = dayText(firstDay, plan.start);
  if (plan.length <= 1) {
    return from;
  }
  const to = dayText(firstDay, endOf(plan) - 1);
  return `${from} to ${to}`;
}

function startsTick(zoom: Zoom, date: Date) {
  switch (zoom) {
    case 'Day':
      return true;
    case 'Week':
      return date.getUTCDay() === 1;
    case 'Month':
      return date.getUTCDate() === 1;
  }
}

function tickLabelOf(zoom: Zoom, date: Date) {
  switch (zoom) {
    case 'Day':
      return WEEKDAY.format(date);
    case 'Week':
      return MONTH.format(date).slice(0, 3);
    case 'Month':
      return MONTH.format(date);
  }
}

function tickNumberOf(zoom: Zoom, date: Date) {
  if (zoom === 'Month') {
    return undefined;
  }
  return date.getUTCDate();
}

export function ticksOf(zoom: Zoom, firstDay: string, days: number) {
  const ticks: Tick[] = [];
  for (let day = 0; day < days; day += 1) {
    const date = dateAt(firstDay, day);
    const current = ticks.at(-1);
    if (current && !startsTick(zoom, date)) {
      current.length += 1;
      continue;
    }
    const label = tickLabelOf(zoom, date);
    const number = tickNumberOf(zoom, date);
    ticks.push({ day, length: 1, label, number });
  }
  return ticks;
}

export function weekendsOf(zoom: Zoom, firstDay: string, days: number) {
  if (zoom === 'Month') {
    return [];
  }
  const all = Array.from({ length: days }, (_, day) => day);
  return all.filter((day) => {
    const weekday = dateAt(firstDay, day).getUTCDay();
    return weekday === 0 || weekday === 6;
  });
}

export function planNamed(plans: readonly Plan[], id: string | null) {
  return plans.find((plan) => plan.id === id);
}

export function plansBefore(plans: readonly Plan[], plan: Plan) {
  const after = plan.after ?? [];
  return plans.filter((listed) => after.includes(listed.id));
}

export function earliestStart(plans: readonly Plan[], plan: Plan) {
  const ends = plansBefore(plans, plan).map(endOf);
  return Math.max(0, ...ends);
}

export function isTooEarly(plans: readonly Plan[], plan: Plan) {
  return plan.start < earliestStart(plans, plan);
}

export function pushed(plans: readonly Plan[]) {
  const next = [...plans];
  next.forEach((plan, index) => {
    const start = Math.max(plan.start, earliestStart(next, plan));
    next[index] = { ...plan, start };
  });
  return next;
}

export function replaced(plans: readonly Plan[], changed: Plan) {
  return plans.map((plan) => {
    if (plan.id === changed.id) {
      return changed;
    }
    return plan;
  });
}

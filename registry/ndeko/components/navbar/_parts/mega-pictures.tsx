import {
  ArrowRightIcon,
  ArrowUpIcon,
  BadgeCheckIcon,
  MessageIcon,
  OfficeBuildingIcon,
} from '@/registry/ndeko/lib/icons';
import { BrandLogo, type BrandSlug } from '@/registry/ndeko/lib/brand-logos';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';

import { NIGHT, SHEET } from './mega-inks';

type PillTone = 'neutral' | 'open' | 'progress' | 'done';

const PILL_TONES: Record<PillTone, string> = {
  neutral: 'bg-foreground/5 text-muted-foreground dark:bg-foreground/12',
  open: 'bg-[oklch(0.45_0.115_78)]/14 text-[oklch(0.45_0.115_78)] dark:bg-[oklch(0.86_0.13_86)]/14 dark:text-[oklch(0.86_0.13_86)]',
  progress:
    'bg-[oklch(0.5_0.12_75)]/15 text-[oklch(0.5_0.12_75)] dark:bg-[oklch(0.8_0.13_80)]/15 dark:text-[oklch(0.8_0.13_80)]',
  done: 'bg-[oklch(0.47_0.13_155)]/12 text-[oklch(0.47_0.13_155)] dark:bg-[oklch(0.7_0.14_155)]/12 dark:text-[oklch(0.7_0.14_155)]',
};

function Pill({ tone, children }: { tone: PillTone; children: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 shrink-0 items-center rounded-full px-2 text-[11px] font-medium',
        PILL_TONES[tone]
      )}
    >
      {children}
    </span>
  );
}

const SHEET_TOP = cn(SHEET, 'rounded-t-xl');

const VOTERS = ['Lena Fischer', 'Marco Silva', 'Aiko Tanaka', 'Sam Okoro'];

export function RequestPicture() {
  return (
    <div className={cn(SHEET_TOP, 'p-3 pb-4')}>
      <div className='flex gap-2.5'>
        <span className='bg-primary/10 hairline-ring ring-primary/25 flex size-9 shrink-0 items-center justify-center rounded-md'>
          <ArrowUpIcon strokeWidth={1.5} className='text-primary size-5' />
        </span>
        <div className='min-w-0'>
          <p className='text-[13px]/4 font-medium'>Export to a table</p>
          <span className='mt-2 flex -space-x-1.5'>
            {VOTERS.map((voter) => (
              <Avatar
                key={voter}
                seed={voter}
                className='ring-card size-6 ring-2'
              />
            ))}
          </span>
        </div>
      </div>
      <p className='bg-primary/10 text-primary-ink mt-3 rounded-md p-2 text-xs font-medium'>
        Added this morning
      </p>
    </div>
  );
}

type PlanItem = { name: string; status: string; tone: PillTone };

const PLAN: PlanItem[] = [
  { name: 'Night theme', status: 'Shipped', tone: 'done' },
  { name: 'Guest access', status: 'In progress', tone: 'progress' },
  { name: 'Print view', status: 'Planned', tone: 'neutral' },
];

export function PlanPicture() {
  return (
    <ul className={cn(SHEET_TOP, 'px-3 py-1.5')}>
      {PLAN.map((item) => (
        <li
          key={item.name}
          className='flex items-center justify-between gap-2 py-1.5 text-[13px]/5 font-medium'
        >
          {item.name}
          <Pill tone={item.tone}>{item.status}</Pill>
        </li>
      ))}
    </ul>
  );
}

const BUBBLE =
  'absolute flex aspect-square items-center justify-center rounded-full font-semibold';

export function BubblePicture() {
  return (
    <div className='relative h-52'>
      <span
        className={cn(
          BUBBLE,
          'top-10 -left-7 w-40 bg-[oklch(0.55_0.2_20)] text-lg text-white'
        )}
      >
        Speed
      </span>
      <span
        className={cn(
          BUBBLE,
          'top-0 right-0 w-22 bg-white/85 text-sm text-[oklch(0.28_0.08_10)]'
        )}
      >
        Invoices
      </span>
      <span
        className={cn(
          BUBBLE,
          'top-28 -right-2 w-18 bg-white/60 text-[13px] text-[oklch(0.28_0.08_10)] dark:bg-white/75'
        )}
      >
        Search
      </span>
    </div>
  );
}

const TOOLS: BrandSlug[] = [
  'figma',
  'github',
  'discord',
  'linear',
  'jira',
  'notion',
];

export function ToolsPicture() {
  return (
    <div className='-mb-5 grid grid-cols-3 gap-2'>
      {TOOLS.map((tool) => (
        <span
          key={tool}
          className='flex h-16 items-center justify-center rounded-lg bg-white'
        >
          <BrandLogo brand={tool} className='size-7 dark:text-(--brand)' />
        </span>
      ))}
    </div>
  );
}

const CHIP = cn(
  SHEET,
  'mb-4 flex items-center gap-2 rounded-lg px-3 py-2 text-[13px]/5 font-medium'
);

export function TeamChip() {
  return (
    <div className={CHIP}>
      <OfficeBuildingIcon
        strokeWidth={1.5}
        className='text-muted-foreground size-4'
      />
      A travel agency
      <BadgeCheckIcon
        strokeWidth={1.5}
        className='text-primary-ink ml-auto size-4'
      />
    </div>
  );
}

export function TopicChip() {
  return (
    <div className={CHIP}>
      <ArrowUpIcon strokeWidth={1.5} className='text-primary size-4' />
      Keyboard shortcuts
    </div>
  );
}

export function StatusChip() {
  return (
    <div className={CHIP}>
      <Pill tone='open'>Draft</Pill>
      <ArrowRightIcon
        strokeWidth={1.5}
        className='text-muted-foreground size-3.5'
      />
      <Pill tone='done'>Published</Pill>
    </div>
  );
}

const PICTURE_HEIGHT = 'h-38';

export function WidgetPicture() {
  return (
    <div className={cn(SHEET_TOP, PICTURE_HEIGHT, 'p-3')}>
      <div className='flex gap-1'>
        <span className='bg-foreground/15 size-2 rounded-full' />
        <span className='bg-foreground/15 size-2 rounded-full' />
        <span className='bg-foreground/15 size-2 rounded-full' />
      </div>
      <div className='mt-5 flex items-end justify-end gap-2'>
        <p className='bg-foreground/6 rounded-lg px-3 py-2 text-[13px]/5 font-medium'>
          Need a hand?
        </p>
        <span className='bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-xl'>
          <MessageIcon strokeWidth={1.5} className='size-5' />
        </span>
      </div>
    </div>
  );
}

const CODE_FIELDS = [
  { name: '"name": ', value: '"Atlas"', end: ',' },
  { name: '"owner": ', value: '"Lena"', end: ',' },
  { name: '"state": ', value: '"active"', end: '' },
];

export function CodePicture() {
  return (
    <div
      className={cn(
        NIGHT,
        PICTURE_HEIGHT,
        'rounded-t-xl p-3 font-mono text-xs/5'
      )}
    >
      <p>
        <span className='text-[oklch(0.8_0.15_150)]'>GET</span> /v1/projects
      </p>
      <p className='mt-2 text-(--ink-muted)'>{'{'}</p>
      {CODE_FIELDS.map((field) => (
        <p key={field.name} className='pl-3 text-(--ink-muted)'>
          {field.name}
          <span className='text-[oklch(0.84_0.14_78)]'>{field.value}</span>
          {field.end}
        </p>
      ))}
    </div>
  );
}

export function AssistantPicture() {
  return (
    <div className={cn(PICTURE_HEIGHT, 'text-[13px]/5')}>
      <p className='bg-foreground/8 ml-auto w-fit rounded-xl px-3 py-2'>
        What is due this week?
      </p>
      <p
        className={cn(SHEET, 'mt-2.5 flex gap-2.5 rounded-xl p-3 font-medium')}
      >
        <BrandLogo brand='claude' className='mt-0.5 size-4' />
        Two tasks. The first one is due on Tuesday.
      </p>
    </div>
  );
}

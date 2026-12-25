'use client';

import { BoxIcon } from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import {
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '@/registry/ndeko/ui/sidebar';

import type { Page, PageRecord } from './pages';

const FRAME =
  'bg-card hairline-ring ring-border relative h-[36rem] w-full min-w-0 max-w-4xl overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const BAR = 'flex h-12 shrink-0 items-center gap-2 px-3';

const BODY =
  'flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4 transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none';

const RECORD =
  'bg-foreground/[0.03] flex items-center gap-3 rounded-lg px-3 py-2.5';

const BRAND =
  'flex h-8 min-w-0 items-center gap-2 overflow-hidden px-1 whitespace-nowrap';

const BRAND_TILE =
  'bg-primary text-primary-foreground flex size-6 shrink-0 items-center justify-center rounded-md';

type DemoFrameProps = {
  children: React.ReactNode;
};

export function DemoFrame({ children }: DemoFrameProps) {
  return <div className={FRAME}>{children}</div>;
}

type PageBarProps = {
  title: string;
  children?: React.ReactNode;
};

export function PageBar({ title, children }: PageBarProps) {
  return (
    <div className={BAR}>
      <SidebarTrigger />
      <h2 className='min-w-0 flex-1 truncate text-sm font-medium'>{title}</h2>
      {children}
    </div>
  );
}

type RecordListProps = {
  records: PageRecord[];
};

export function RecordList({ records }: RecordListProps) {
  return (
    <ul className='flex flex-col gap-1.5'>
      {records.map((record) => (
        <li key={record.title} className={RECORD}>
          <div className='min-w-0 flex-1'>
            <p className='truncate text-[13px] font-medium'>{record.title}</p>
            <p className='text-muted-foreground truncate text-xs'>
              {record.hint}
            </p>
          </div>
          <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
            {record.meta}
          </span>
        </li>
      ))}
    </ul>
  );
}

type PageViewProps = {
  page: Page;
  children?: React.ReactNode;
};

export function PageView({ page, children }: PageViewProps) {
  return (
    <>
      <PageBar title={page.label}>{children}</PageBar>
      <div key={page.id} className={BODY}>
        <p className='text-muted-foreground text-[13px]'>{page.summary}</p>
        <RecordList records={page.records} />
      </div>
    </>
  );
}

type PageButtonProps = {
  page: Page;
  active: string;
  onOpen: (id: string) => void;
  count?: number;
};

export function PageButton({
  page,
  active,
  onOpen,
  count = 0,
}: PageButtonProps) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={active === page.id}
        tooltip={page.label}
        onClick={() => onOpen(page.id)}
      >
        <page.icon />
        <span className='min-w-0 flex-1 truncate'>{page.label}</span>
      </SidebarMenuButton>
      {count > 0 && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
    </SidebarMenuItem>
  );
}

type BrandRowProps = {
  name: string;
};

export function BrandRow({ name }: BrandRowProps) {
  return (
    <div className={BRAND}>
      <span className={BRAND_TILE}>
        <BoxIcon className='size-3.5' />
      </span>
      <span className='min-w-0 flex-1 truncate text-sm font-semibold transition-opacity duration-150 group-data-[collapsed=icon]/sidebar:opacity-0'>
        {name}
      </span>
    </div>
  );
}

type PersonFaceProps = {
  name: string;
  hint: string;
};

export function PersonFace({ name, hint }: PersonFaceProps) {
  return (
    <>
      <Avatar className='size-6' seed={name} />
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{name}</span>
        <span className='text-muted-foreground truncate text-xs font-normal'>
          {hint}
        </span>
      </span>
    </>
  );
}

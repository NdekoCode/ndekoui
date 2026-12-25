'use client';

import type { Icon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';

export const ROW = 'flex min-h-14 items-center gap-3 px-4 py-2.5 sm:px-5';

export const ENTER =
  'transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0';

export const ICON_TILE =
  'keycap-3d text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg [&>svg]:size-4';

export const PANEL_FOOT =
  'bg-foreground/[0.025] text-muted-foreground flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 text-xs sm:px-5';

export const NOTE =
  'bg-foreground/[0.03] text-muted-foreground rounded-lg px-3 py-2 text-xs text-pretty';

const PANEL =
  'bg-card hairline-ring ring-border flex w-full flex-col overflow-hidden rounded-xl text-[13px] shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const ROLE_TRIGGER =
  'text-muted-foreground hover:bg-foreground/5 hover:text-foreground data-popup-open:bg-foreground/5 w-auto min-w-0 shrink-0 gap-1 border-transparent bg-transparent px-2 shadow-none ring-0 dark:bg-transparent';

export type OrgRole = 'owner' | 'admin' | 'member' | 'viewer';

export const ASSIGNABLE_ROLES: OrgRole[] = ['admin', 'member', 'viewer'];

export const ROLE_LABELS: Record<OrgRole, string> = {
  owner: 'Owner',
  admin: 'Admin',
  member: 'Member',
  viewer: 'Viewer',
};

export const ROLE_LINES: Record<OrgRole, string> = {
  owner: 'Everything, billing and deletion included',
  admin: 'Manages people and settings',
  member: 'Creates and edits projects',
  viewer: 'Reads and comments',
};

export function isEmail(text: string) {
  if (/\s/.test(text)) {
    return false;
  }
  const parts = text.split('@');
  if (parts.length !== 2) {
    return false;
  }
  const [local, domain] = parts;
  const hasLocal = local !== '';
  const hasDot = domain.includes('.');
  const hasEdgeDot = domain.startsWith('.') || domain.endsWith('.');
  const isDomain = hasDot && !hasEdgeDot;
  return hasLocal && isDomain;
}

export function emailProblemOf(email: string) {
  const trimmed = email.trim();
  if (trimmed === '') {
    return 'Enter an email';
  }
  if (!isEmail(trimmed)) {
    return 'Enter an email like name@company.com';
  }
  return null;
}

export function slugOf(name: string) {
  const words = name.toLowerCase().split(/[^a-z0-9]+/);
  const filled = words.filter(Boolean);
  return filled.join('-');
}

export function glyph(IconMark: Icon, className: string) {
  return <IconMark className={className} />;
}

type AccountPanelProps = {
  title: string;
  line: string;
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
};

export function AccountPanel({
  title,
  line,
  action,
  className,
  children,
}: AccountPanelProps) {
  return (
    <section aria-label={title} className={cn(PANEL, className)}>
      <header className='flex flex-wrap items-start justify-between gap-x-4 gap-y-3 px-4 pt-4 pb-3 sm:px-5'>
        <div className='flex min-w-0 flex-1 basis-56 flex-col gap-0.5'>
          <h2 className='text-sm font-medium text-balance'>{title}</h2>
          <p className='text-muted-foreground text-xs text-pretty'>{line}</p>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

type RowTextProps = {
  title: string;
  line: string;
};

export function RowText({ title, line }: RowTextProps) {
  return (
    <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
      <span className='truncate text-[13px] leading-tight font-medium'>
        {title}
      </span>
      <span className='text-muted-foreground text-xs leading-snug text-pretty [overflow-wrap:anywhere]'>
        {line}
      </span>
    </span>
  );
}

type RoleSelectProps = {
  value: OrgRole;
  onValueChange: (role: OrgRole) => void;
  label: string;
  disabled?: boolean;
};

export function RoleSelect({
  value,
  onValueChange,
  label,
  disabled = false,
}: RoleSelectProps) {
  function changeValue(role: OrgRole | null) {
    if (role) {
      onValueChange(role);
    }
  }

  return (
    <Select
      items={ROLE_LABELS}
      value={value}
      disabled={disabled}
      onValueChange={changeValue}
    >
      <SelectTrigger size='sm' aria-label={label} className={ROLE_TRIGGER}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent align='end' className='w-60'>
        {ASSIGNABLE_ROLES.map((role) => (
          <SelectItem key={role} value={role} className='h-auto py-1.5'>
            <span className='flex min-w-0 flex-col'>
              <span className='text-foreground text-[13px] font-medium'>
                {ROLE_LABELS[role]}
              </span>
              <span className='text-muted-foreground truncate text-xs leading-snug'>
                {ROLE_LINES[role]}
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

import { CompanyMark } from '@/registry/ndeko/ui/company-mark';

export const SWITCH_TRIGGER =
  'bg-card hairline-ring ring-border hover:bg-foreground/[0.02] data-popup-open:bg-foreground/[0.03] focus-visible:ring-ring flex h-12 w-full min-w-0 items-center gap-2.5 rounded-lg px-2.5 text-left shadow-[0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-2';

export const SWITCH_CHEVRON = 'text-muted-foreground size-3.5 shrink-0';

export function countText(count: number, one: string, many: string) {
  if (count === 1) {
    return `1 ${one}`;
  }
  return `${count} ${many}`;
}

type WorkspaceFaceProps = {
  name: string;
  hint: string;
};

export function WorkspaceFace({ name, hint }: WorkspaceFaceProps) {
  return (
    <>
      <CompanyMark seed={name} className='size-7 rounded-md' />
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{name}</span>
        <span className='text-muted-foreground truncate text-xs'>{hint}</span>
      </span>
    </>
  );
}

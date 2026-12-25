import { cn } from '@/registry/ndeko/lib/utils';

function shownClassOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'flex';
  }
  return 'hidden lg:flex';
}

type PhoneProps = {
  label: string;
  isCurrent: boolean;
  children: React.ReactNode;
};

export function Phone({ label, isCurrent, children }: PhoneProps) {
  return (
    <section
      aria-label={label}
      className={cn('w-full justify-center lg:w-auto', shownClassOf(isCurrent))}
    >
      <div className='bg-foreground/[0.08] hairline-ring ring-foreground/15 w-full max-w-[19.5rem] rounded-[2.75rem] p-2 transition-opacity duration-200'>
        <div className='bg-background relative flex h-[38rem] flex-col overflow-hidden rounded-[2.25rem]'>
          <div
            aria-hidden='true'
            className='flex items-center justify-between px-7 pt-4 pb-2 text-xs font-medium tabular-nums'
          >
            <span>9:41</span>
            <span className='bg-foreground h-5 w-16 rounded-full' />
            <span className='border-foreground/50 h-2.5 w-5 rounded-[3px] border' />
          </div>
          <div className='flex min-h-0 flex-1 flex-col px-6 pt-4 pb-6'>
            {children}
          </div>
          <span
            aria-hidden='true'
            className='bg-foreground/30 absolute bottom-2 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full'
          />
        </div>
      </div>
    </section>
  );
}

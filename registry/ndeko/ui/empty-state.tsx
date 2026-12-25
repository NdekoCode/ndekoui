import { cn } from '@/registry/ndeko/lib/utils';

const SHELL =
  'flex w-full flex-col items-center justify-center gap-4 px-6 py-10 text-center';

const ICON_TILE =
  "bg-foreground/[0.05] text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl [&_svg:not([class*='size-'])]:size-5";

const ACTIONS = 'flex flex-wrap items-center justify-center gap-2';

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
  /** The actions under the text. */
  children?: React.ReactNode;
};

function EmptyState({
  title,
  description,
  icon,
  className,
  children,
}: EmptyStateProps) {
  return (
    <div data-slot='empty-state' className={cn(SHELL, className)}>
      {icon && (
        <span aria-hidden='true' className={ICON_TILE}>
          {icon}
        </span>
      )}
      <div className='flex max-w-xs flex-col gap-1'>
        <p className='text-sm font-medium text-balance'>{title}</p>
        {description && (
          <p className='text-muted-foreground text-[13px] text-pretty'>
            {description}
          </p>
        )}
      </div>
      {children && <div className={ACTIONS}>{children}</div>}
    </div>
  );
}

export { EmptyState, type EmptyStateProps };

import { Avatar } from '@/registry/ndeko/ui/avatar';

const CHIP =
  'bg-foreground/[0.03] flex items-center gap-3 rounded-lg py-2 pr-2 pl-3';

type AccountChipProps = {
  name: string;
  email: string;
  children?: React.ReactNode;
};

export function AccountChip({ name, email, children }: AccountChipProps) {
  return (
    <div className={CHIP}>
      <Avatar seed={email} />
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{name}</span>
        <span className='text-muted-foreground truncate text-xs'>{email}</span>
      </span>
      {children}
    </div>
  );
}

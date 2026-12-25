import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';

import { STATUS_DOTS, type Status } from './model';

const DOT =
  'ring-card absolute right-0 bottom-0 size-2.5 rounded-full ring-2 transition-colors duration-200';

type FaceProps = {
  name: string;
  status: Status;
  className?: string;
};

export function Face({ name, status, className = 'size-8' }: FaceProps) {
  return (
    <span className='relative inline-flex shrink-0'>
      <Avatar seed={name} className={className} />
      <span className={cn(DOT, STATUS_DOTS[status])} />
    </span>
  );
}

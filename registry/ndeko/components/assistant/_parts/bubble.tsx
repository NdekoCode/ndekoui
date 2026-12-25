import { cn } from '@/registry/ndeko/lib/utils';

import { ENTER } from './panel';

const MINE =
  'bg-primary/10 ms-auto w-fit max-w-[85%] rounded-xl rounded-br-sm px-3 py-2 text-[13px] text-pretty break-words';

const THEIRS =
  'me-auto w-fit max-w-[92%] text-[13px] leading-relaxed text-pretty break-words';

const DOT = 'bg-foreground/40 size-1.5 animate-pulse rounded-full';

function bubbleClassOf(isMine: boolean) {
  if (isMine) {
    return cn(ENTER, MINE);
  }
  return cn(ENTER, THEIRS);
}

type BubbleProps = {
  isMine?: boolean;
  children: React.ReactNode;
};

export function Bubble({ isMine = false, children }: BubbleProps) {
  return <div className={bubbleClassOf(isMine)}>{children}</div>;
}

export function Thinking({ label }: { label: string }) {
  return (
    <div
      role='status'
      className={cn(
        ENTER,
        'text-muted-foreground flex items-center gap-2 text-xs'
      )}
    >
      <span aria-hidden='true' className='flex gap-1'>
        <span className={DOT} />
        <span className={DOT} style={{ animationDelay: '150ms' }} />
        <span className={DOT} style={{ animationDelay: '300ms' }} />
      </span>
      {label}
    </div>
  );
}

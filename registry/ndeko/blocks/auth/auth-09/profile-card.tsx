import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';

import { handleOf } from './data';

const PLACEHOLDER = 'bg-foreground/[0.07] rounded-full';

const LINE = 'block h-3';

const ARRIVE =
  'transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0';

type PlaceholderLineProps = {
  width: string;
};

function PlaceholderLine({ width }: PlaceholderLineProps) {
  return <span style={{ width }} className={cn(PLACEHOLDER, LINE)} />;
}

type ProfileCardProps = {
  name: string;
  headline: string;
  topics: string[];
};

export function ProfileCard({ name, headline, topics }: ProfileCardProps) {
  const shownName = name.trim();
  const shownHeadline = headline.trim();
  const hasName = shownName !== '';
  const hasHeadline = shownHeadline !== '';
  const hasTopics = topics.length > 0;

  return (
    <div className='bg-card hairline-ring ring-border w-full max-w-xs overflow-hidden rounded-xl p-6 shadow-md shadow-black/5'>
      <div className='flex flex-col items-center gap-4 text-center'>
        {hasName && <Avatar seed={shownName} className='size-20' />}
        {!hasName && (
          <span className='bg-foreground/[0.06] size-20 rounded-full' />
        )}
        <div className='flex min-h-11 w-full flex-col items-center justify-center gap-1.5'>
          {hasName && (
            <p className={ARRIVE}>
              <span className='block max-w-60 truncate text-base font-semibold'>
                {shownName}
              </span>
              <span className='text-muted-foreground block max-w-60 truncate text-xs'>
                {`@${handleOf(shownName)}`}
              </span>
            </p>
          )}
          {!hasName && (
            <>
              <PlaceholderLine width='55%' />
              <PlaceholderLine width='35%' />
            </>
          )}
        </div>
        <div className='flex min-h-10 w-full flex-col items-center justify-center gap-1.5'>
          {hasHeadline && (
            <p className='w-full text-[13px] text-pretty break-words'>
              {shownHeadline}
            </p>
          )}
          {!hasHeadline && (
            <>
              <PlaceholderLine width='85%' />
              <PlaceholderLine width='60%' />
            </>
          )}
        </div>
        <div className='flex min-h-6 flex-wrap justify-center gap-1.5'>
          {topics.map((topic) => (
            <span key={topic} className={ARRIVE}>
              <Badge variant='secondary'>{topic}</Badge>
            </span>
          ))}
          {!hasTopics && (
            <>
              <span className={cn(PLACEHOLDER, 'h-5 w-14')} />
              <span className={cn(PLACEHOLDER, 'h-5 w-18')} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

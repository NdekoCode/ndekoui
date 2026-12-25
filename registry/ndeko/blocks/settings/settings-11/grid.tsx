'use client';

import {
  BellIcon,
  MailIcon,
  SmartphoneIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';

import {
  canChange,
  CHANNEL_LABELS,
  CHANNELS,
  columnReachOf,
  GROUPS,
  NOTICES,
  SHORT_LABELS,
  toggleCell,
  toggleColumn,
  type Channel,
  type MatrixProps,
} from './model';

const COLUMNS =
  'grid grid-cols-[minmax(0,1fr)_repeat(3,3rem)] items-center gap-x-1 @xl:grid-cols-[minmax(0,1fr)_repeat(3,6rem)]';

const CHANNEL_ICONS: Record<Channel, Icon> = {
  app: BellIcon,
  email: MailIcon,
  phone: SmartphoneIcon,
};

type ChannelHeadProps = MatrixProps & {
  channel: Channel;
};

function ChannelHead({ channel, matrix, setMatrix }: ChannelHeadProps) {
  const reach = columnReachOf(matrix, channel);
  const label = CHANNEL_LABELS[channel];
  const ChannelIcon = CHANNEL_ICONS[channel];

  return (
    <div className='flex flex-col items-center gap-1.5 text-center'>
      <span aria-hidden='true' className='text-muted-foreground [&_svg]:size-4'>
        <ChannelIcon />
      </span>
      <span className='text-xs font-medium @xl:hidden'>
        {SHORT_LABELS[channel]}
      </span>
      <span className='hidden text-xs font-medium @xl:block'>{label}</span>
      <Checkbox
        checked={reach === 'all'}
        indeterminate={reach === 'some'}
        disabled={matrix.isPaused}
        aria-label={`All events: ${label}`}
        onCheckedChange={() => setMatrix((now) => toggleColumn(now, channel))}
      />
    </div>
  );
}

type NoticeRowProps = MatrixProps & {
  index: number;
};

function NoticeRow({ index, matrix, setMatrix }: NoticeRowProps) {
  const { label, hint } = NOTICES[index];

  return (
    <li
      className={cn(
        COLUMNS,
        'hover:bg-foreground/[0.02] -mx-2 rounded-lg px-2 py-2.5 transition-colors duration-150'
      )}
    >
      <div className='min-w-0 pr-2'>
        <p className='text-[13px] font-medium'>{label}</p>
        <p className='text-muted-foreground text-xs'>{hint}</p>
      </div>
      {CHANNELS.map((channel) => (
        <span key={channel} className='flex justify-center'>
          <Checkbox
            checked={matrix.grid[index][channel]}
            disabled={!canChange(matrix, index, channel)}
            aria-label={`${label}: ${CHANNEL_LABELS[channel]}`}
            onCheckedChange={() =>
              setMatrix((now) => toggleCell(now, index, channel))
            }
          />
        </span>
      ))}
    </li>
  );
}

type NoticeGroupProps = MatrixProps & {
  group: string;
};

function NoticeGroup({ group, matrix, setMatrix }: NoticeGroupProps) {
  return (
    <section aria-label={group} className='flex flex-col'>
      <h2 className='text-muted-foreground pb-1 text-xs font-medium'>
        {group}
      </h2>
      <ul>
        {NOTICES.map((notice, index) => {
          if (notice.group !== group) {
            return null;
          }
          return (
            <NoticeRow
              key={notice.label}
              index={index}
              matrix={matrix}
              setMatrix={setMatrix}
            />
          );
        })}
      </ul>
    </section>
  );
}

export function MatrixGrid({ matrix, setMatrix }: MatrixProps) {
  return (
    <div className='flex flex-col gap-5'>
      <div className={COLUMNS}>
        <p className='text-muted-foreground self-end text-xs'>Tell me when</p>
        {CHANNELS.map((channel) => (
          <ChannelHead
            key={channel}
            channel={channel}
            matrix={matrix}
            setMatrix={setMatrix}
          />
        ))}
      </div>
      {GROUPS.map((group) => (
        <NoticeGroup
          key={group}
          group={group}
          matrix={matrix}
          setMatrix={setMatrix}
        />
      ))}
    </div>
  );
}

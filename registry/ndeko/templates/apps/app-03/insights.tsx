'use client';

import { ClockIcon, ListChecksIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Skeleton } from '@/registry/ndeko/ui/skeleton';

import { SPEAKERS, type Point } from './data';
import {
  clockOf,
  focusMoment,
  isLiveOpen,
  openActionsOf,
  openMeetingOf,
  pointsOf,
  toggleAction,
  type Action,
} from './model';
import type { Store } from './store';

const POINT =
  'group/point flex w-full cursor-pointer flex-col gap-1 rounded-lg px-2.5 py-2 text-start outline-none transition-colors duration-150 hover:bg-foreground/[0.04] focus-visible:ring-[3px] focus-visible:ring-ring/25';

function actionToneOf(isDone: boolean) {
  if (isDone) {
    return 'text-muted-foreground line-through decoration-foreground/30';
  }
  return 'text-foreground';
}

type StoreProps = {
  store: Store;
};

function PointRow({ store, point }: StoreProps & { point: Point }) {
  const { act } = store;

  return (
    <li>
      <button
        type='button'
        className={POINT}
        onClick={() => act((recorder) => focusMoment(recorder, point.at))}
      >
        <span className='text-[13px] leading-5 text-pretty'>{point.text}</span>
        <span className='text-muted-foreground group-hover/point:text-primary-ink inline-flex items-center gap-1 text-xs tabular-nums transition-colors duration-150'>
          <ClockIcon className='size-3' />
          {`Said at ${clockOf(point.at)}`}
        </span>
      </button>
    </li>
  );
}

function ActionRow({ store, action }: StoreProps & { action: Action }) {
  const { act } = store;
  const owner = SPEAKERS[action.owner].name;

  return (
    <li className='flex items-start gap-2.5 px-2.5 py-2'>
      <span className='flex h-5 items-center'>
        <Checkbox
          checked={action.isDone}
          aria-label={action.text}
          onCheckedChange={() =>
            act((recorder) => toggleAction(recorder, action.id))
          }
        />
      </span>
      <div className='min-w-0 flex-1'>
        <p
          className={cn(
            'text-[13px] leading-5 text-pretty transition-colors duration-150',
            actionToneOf(action.isDone)
          )}
        >
          {action.text}
        </p>
        <p className='text-muted-foreground flex items-center gap-1.5 pt-1 text-xs'>
          <Avatar seed={owner} className='size-4' />
          <span className='truncate'>{owner}</span>
        </p>
      </div>
    </li>
  );
}

function Waiting({ isWriting }: { isWriting: boolean }) {
  if (isWriting) {
    return (
      <div aria-hidden='true' className='flex flex-col gap-3 px-2.5 py-2'>
        <Skeleton className='h-3.5 w-full' />
        <Skeleton className='h-3.5 w-4/5' />
        <Skeleton className='h-3.5 w-11/12' />
        <Skeleton className='h-3.5 w-3/5' />
      </div>
    );
  }
  return (
    <div className='flex flex-col items-center gap-1 px-6 py-14 text-center'>
      <span className='keycap-3d text-muted-foreground mb-2 grid size-9 place-items-center rounded-lg'>
        <ListChecksIcon className='size-4' />
      </span>
      <p className='text-sm font-medium'>The summary comes at the end</p>
      <p className='text-muted-foreground text-[13px] text-balance'>
        Finish the recording to get the main points and who does what.
      </p>
    </div>
  );
}

export function Insights({ store }: StoreProps) {
  const { recorder } = store;
  const meeting = openMeetingOf(recorder);
  if (!meeting) {
    return null;
  }
  const isWriting = recorder.phase === 'writing' && isLiveOpen(recorder);
  const points = pointsOf(meeting);
  const left = countOf(openActionsOf(meeting), 'action');
  if (!meeting.isFinished) {
    return <Waiting isWriting={isWriting} />;
  }
  if (points.length === 0) {
    return (
      <p className='text-muted-foreground px-2.5 py-14 text-center text-[13px] text-balance'>
        This recording was too short to summarize.
      </p>
    );
  }
  return (
    <div className='flex flex-col gap-5 pb-36 transition-opacity duration-200 @4xl:pb-6 starting:opacity-0'>
      <section className='flex flex-col gap-1'>
        <h2 className='px-2.5 text-[13px] font-semibold'>Main points</h2>
        <ul className='flex flex-col gap-px'>
          {points.map((point) => (
            <PointRow key={point.at} store={store} point={point} />
          ))}
        </ul>
      </section>
      <section className='flex flex-col gap-1'>
        <div className='flex items-baseline justify-between px-2.5'>
          <h2 className='text-[13px] font-semibold'>Who does what</h2>
          <p className='text-muted-foreground text-xs tabular-nums'>
            {left} left
          </p>
        </div>
        <ul className='bg-card hairline-ring ring-border flex flex-col rounded-xl py-1 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
          {meeting.actions.map((action) => (
            <ActionRow key={action.id} store={store} action={action} />
          ))}
        </ul>
      </section>
    </div>
  );
}

'use client';

import { useState } from 'react';

import {
  CalculatorIcon,
  CheckIcon,
  GiftIcon,
  MapPinIcon,
  TruckIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';

const PLAN_DAYS = Array.from({ length: 21 }, (_, day) => day);

const ITEM =
  'hover:bg-foreground/[0.04] focus-visible:ring-ring/40 aria-[current=true]:bg-foreground/[0.06] flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px] max-sm:w-auto max-sm:shrink-0';

const PICTURE =
  'bg-foreground/[0.03] hairline-ring ring-border relative flex h-44 items-center justify-center overflow-hidden rounded-lg transition-opacity duration-200 starting:opacity-0';

function dayClassOf(day: number) {
  const weekday = day % 7;
  const hasOrder = weekday === 1 || weekday === 4;
  if (hasOrder) {
    return 'bg-primary/70';
  }
  return 'bg-foreground/[0.07]';
}

function MapPicture() {
  return (
    <div aria-hidden='true' className='contents'>
      <span className='border-foreground/20 absolute top-1/2 right-10 left-10 border-t-2 border-dashed' />
      <span className='bg-foreground/20 absolute top-1/2 left-9 size-3 -translate-y-1/2 rounded-full' />
      <span className='bg-primary/15 text-primary-ink absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full'>
        <TruckIcon className='size-6' />
      </span>
      <span className='text-foreground/60 absolute top-1/2 right-7 -translate-y-1/2'>
        <MapPinIcon className='bg-card size-6' />
      </span>
    </div>
  );
}

function PlanPicture() {
  return (
    <div aria-hidden='true' className='grid grid-cols-7 gap-1.5'>
      {PLAN_DAYS.map((day) => (
        <span key={day} className={cn('size-5 rounded-md', dayClassOf(day))} />
      ))}
    </div>
  );
}

function ListPicture() {
  return (
    <div
      aria-hidden='true'
      className='surface-raised mt-10 flex w-44 flex-col gap-3 rounded-t-lg p-4 pb-10'
    >
      <span className='bg-foreground/60 h-2.5 w-20 rounded-full' />
      <span className='bg-foreground/15 h-2 w-full rounded-full' />
      <span className='bg-foreground/15 h-2 w-28 rounded-full' />
      <span className='bg-foreground/60 mt-1 h-2.5 w-24 rounded-full' />
      <span className='bg-foreground/15 h-2 w-full rounded-full' />
    </div>
  );
}

function TillPicture() {
  return (
    <div aria-hidden='true' className='flex items-end gap-4'>
      <span className='surface-raised text-primary-ink flex h-24 w-20 items-center justify-center rounded-lg'>
        <CalculatorIcon className='size-8' />
      </span>
      <span className='surface-raised text-muted-foreground flex h-20 w-16 items-center justify-center rounded-lg'>
        <CalculatorIcon className='size-6' />
      </span>
    </div>
  );
}

const NEWS = [
  {
    title: 'The van on a map',
    text: 'Customers follow their delivery from the shop to the door, and stop calling at eight.',
    date: '12 Mar',
    action: 'Turn on the map',
    picture: MapPicture,
  },
  {
    title: 'Weekly plans',
    text: 'An order that repeats by itself, with a pause for holidays.',
    date: '28 Feb',
    action: 'Create a plan',
    picture: PlanPicture,
  },
  {
    title: 'Night list on paper',
    text: 'Print the list for the bakers in large letters, sorted by oven.',
    date: '9 Feb',
    action: "Print tonight's list",
    picture: ListPicture,
  },
  {
    title: 'Two tills',
    text: 'Open a second till on a busy Saturday. Both write in the same book.',
    date: '20 Jan',
    action: 'Add a till',
    picture: TillPicture,
  },
];

const EVERY_NEWS = NEWS.map((_, index) => index);

const FIRST_SEEN = [3];

const NO_NEWS: number[] = [];

function triggerLabelOf(unread: number) {
  if (unread === 0) {
    return 'What is new';
  }
  return `What is new, ${unread} unread`;
}

function currentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'true';
  }
  return undefined;
}

type NewsPageProps = {
  news: (typeof NEWS)[number];
  isTried: boolean;
  onTry: () => void;
};

function NewsPage({ news, isTried, onTry }: NewsPageProps) {
  const { title, text, date, action, picture: Picture } = news;

  return (
    <article className='flex min-w-0 flex-1 flex-col gap-4 p-4'>
      <div className={PICTURE}>
        <Picture />
      </div>
      <div className='flex flex-col gap-1'>
        <p className='text-muted-foreground text-xs'>{date}</p>
        <h3 className='text-lg font-semibold text-balance'>{title}</h3>
        <p className='text-muted-foreground min-h-10 text-[13px] text-pretty'>
          {text}
        </p>
      </div>
      <div className='mt-auto flex h-9 items-center'>
        {isTried ? (
          <p
            role='status'
            className='text-success-foreground flex items-center gap-1.5 text-[13px]'
          >
            <CheckIcon className='size-4' />
            It is waiting in the menu
          </p>
        ) : (
          <Button onClick={onTry}>{action}</Button>
        )}
      </div>
    </article>
  );
}

export default function Tour04() {
  const [isOpen, setIsOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  const [seen, setSeen] = useState(FIRST_SEEN);
  const [tried, setTried] = useState(NO_NEWS);
  const unread = NEWS.length - seen.length;

  function show(index: number) {
    setCurrent(index);
    if (!seen.includes(index)) {
      setSeen([...seen, index]);
    }
  }

  function openCurrent() {
    show(current);
    setIsOpen(true);
  }

  return (
    <div className='flex flex-col items-center gap-2'>
      <Button
        variant='outline'
        aria-label={triggerLabelOf(unread)}
        aria-haspopup='dialog'
        onClick={openCurrent}
      >
        <GiftIcon />
        What is new
        {unread > 0 && (
          <span className='bg-primary text-primary-foreground flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold tabular-nums'>
            {unread}
          </span>
        )}
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className='max-w-2xl p-0' contentClassName='gap-0'>
          <div className='hairline-b border-border flex h-12 items-center gap-2 pr-12 pl-4'>
            <DialogTitle className='text-sm font-semibold'>
              What is new
            </DialogTitle>
            <DialogDescription className='sr-only'>
              Four changes since January
            </DialogDescription>
            <Button
              variant='ghost'
              size='sm'
              className='ml-auto'
              disabled={unread === 0}
              onClick={() => setSeen(EVERY_NEWS)}
            >
              Mark all as read
            </Button>
          </div>
          <div className='flex flex-col sm:min-h-96 sm:flex-row'>
            <nav
              aria-label='Changes'
              className='hairline-b border-border sm:hairline-r flex gap-1 overflow-x-auto p-2 sm:w-52 sm:shrink-0 sm:flex-col sm:border-b-0'
            >
              {NEWS.map(({ title, date }, index) => (
                <button
                  key={title}
                  type='button'
                  aria-current={currentOf(index === current)}
                  className={ITEM}
                  onClick={() => show(index)}
                >
                  <span className='flex min-w-0 flex-1 flex-col'>
                    <span className='truncate text-[13px] font-medium'>
                      {title}
                    </span>
                    <span className='text-muted-foreground text-xs'>
                      {date}
                    </span>
                  </span>
                  {!seen.includes(index) && (
                    <span className='bg-primary size-2 shrink-0 rounded-full'>
                      <span className='sr-only'>Unread</span>
                    </span>
                  )}
                </button>
              ))}
            </nav>
            <NewsPage
              key={current}
              news={NEWS[current]}
              isTried={tried.includes(current)}
              onTry={() => setTried([...tried, current])}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

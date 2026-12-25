'use client';

import { useId, useState, type KeyboardEvent } from 'react';

import {
  HouseIcon,
  InboxIcon,
  ListChecksIcon,
  MailIcon,
  PlusIcon,
  ShoppingBagIcon,
  UserRoundIcon,
} from '@/registry/ndeko/lib/icons';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

const PHONE =
  'bg-card hairline-ring ring-border relative flex h-[30rem] w-full min-w-0 max-w-80 flex-col overflow-hidden rounded-2xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const BAR =
  'surface-raised absolute inset-x-3 bottom-3 z-20 grid h-14 grid-cols-5 items-center rounded-full px-1';

const TAB =
  'text-muted-foreground focus-visible:ring-ring/40 aria-[current=page]:text-primary-ink relative mx-auto flex size-11 cursor-pointer items-center justify-center rounded-full outline-none transition-[color,scale] duration-150 focus-visible:ring-[3px] active:scale-90 motion-reduce:transition-colors [&_svg]:size-5';

const MARK =
  'bg-primary absolute bottom-1 h-1 w-4 rounded-full transition-[opacity,scale] duration-200 starting:scale-x-0 starting:opacity-0';

const COUNT =
  'bg-primary text-primary-foreground absolute top-0.5 right-0 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums';

const CREATE =
  'bg-primary text-primary-foreground focus-visible:ring-ring/40 mx-auto flex size-11 cursor-pointer items-center justify-center rounded-full outline-none transition-[scale,rotate] duration-200 ease-(--ease-out-strong) focus-visible:ring-[3px] active:scale-90 aria-expanded:rotate-45 motion-reduce:transition-none [&_svg]:size-5';

const VEIL =
  'bg-background/70 absolute inset-0 z-10 transition-opacity duration-200 starting:opacity-0';

const CHOICE =
  'surface-raised hover:bg-foreground/[0.03] focus-visible:ring-ring/40 flex h-11 w-52 cursor-pointer items-center gap-3 rounded-full px-4 text-[13px] font-medium outline-none transition-[opacity,translate] duration-200 ease-(--ease-out-strong) focus-visible:ring-[3px] starting:translate-y-6 starting:opacity-0 motion-reduce:transition-opacity [&_svg]:size-4';

const PLACES = [
  {
    name: 'Today',
    icon: HouseIcon,
    lines: ['Bake the rye order', 'Call the mill', 'Close at six'],
  },
  {
    name: 'Orders',
    icon: ShoppingBagIcon,
    lines: ['Harbor Row, 40 loaves', 'Pinecrest, 12 loaves'],
  },
  {
    name: 'Inbox',
    icon: InboxIcon,
    lines: [
      'Milo asks about Thursday',
      'The mill sent a price',
      'A thank you note',
    ],
  },
  {
    name: 'Profile',
    icon: UserRoundIcon,
    lines: ['Ines Varga', 'Morning shift'],
  },
];

const CREATIONS = [
  {
    name: 'New order',
    icon: ShoppingBagIcon,
    place: 1,
  },
  {
    name: 'New message',
    icon: MailIcon,
    place: 2,
  },
  {
    name: 'New task',
    icon: ListChecksIcon,
    place: 0,
  },
];

const INBOX = 2;

const CHOICE_DELAY_MS = 40;

type Phone = {
  place: number;
  unread: number;
  isCreating: boolean;
  added: readonly { place: number; name: string }[];
};

const FIRST_PHONE: Phone = {
  place: 0,
  unread: 3,
  isCreating: false,
  added: [],
};

function visitedOf(phone: Phone, place: number): Phone {
  const visited = { ...phone, place, isCreating: false };
  if (place === INBOX) {
    return { ...visited, unread: 0 };
  }
  return visited;
}

function createdOf(phone: Phone, index: number) {
  const { place, name } = CREATIONS[index];
  const added = [...phone.added, { place, name }];
  return visitedOf({ ...phone, added }, place);
}

function linesOf({ place, added }: Phone) {
  const own = added.filter((line) => line.place === place);
  const names = own.map((line) => line.name);
  return [...PLACES[place].lines, ...names];
}

function currentOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'page';
  }
  return undefined;
}

function tabLabelOf(name: string, unread: number) {
  if (unread === 0) {
    return name;
  }
  return `${name}, ${unread} unread`;
}

function createLabelOf(isOpen: boolean) {
  if (isOpen) {
    return 'Close the menu';
  }
  return 'Create';
}

function delayStyleOf(index: number) {
  const stepsFromButton = CREATIONS.length - 1 - index;
  const delay = stepsFromButton * CHOICE_DELAY_MS;
  return { transitionDelay: `${delay}ms` };
}

type PlaceTabProps = {
  index: number;
  isCurrent: boolean;
  unread?: number;
  onVisit: (index: number) => void;
};

function PlaceTab({ index, isCurrent, unread = 0, onVisit }: PlaceTabProps) {
  const { name, icon: Icon } = PLACES[index];

  return (
    <button
      type='button'
      aria-label={tabLabelOf(name, unread)}
      aria-current={currentOf(isCurrent)}
      className={TAB}
      onClick={() => onVisit(index)}
    >
      <Icon />
      {isCurrent && <span aria-hidden='true' className={MARK} />}
      {unread > 0 && (
        <span aria-hidden='true' className={COUNT}>
          {unread}
        </span>
      )}
    </button>
  );
}

export default function Dock03() {
  const createId = useId();
  const [phone, setPhone] = useState(FIRST_PHONE);
  const { place, unread, isCreating } = phone;

  function pressKey(event: KeyboardEvent) {
    const isClosing = event.key === 'Escape' && isCreating;
    if (!isClosing) {
      return;
    }
    event.stopPropagation();
    setPhone({ ...phone, isCreating: false });
    focusOn(createId);
  }

  function visit(next: number) {
    setPhone(visitedOf(phone, next));
  }

  return (
    <div
      role='group'
      aria-label='Phone app with a tab dock'
      className={PHONE}
      onKeyDown={pressKey}
    >
      <section
        key={place}
        className='flex flex-1 flex-col gap-3 p-5 transition-opacity duration-200 starting:opacity-0'
      >
        <h3 className='text-xl font-semibold'>{PLACES[place].name}</h3>
        <ul className='flex flex-col'>
          {linesOf(phone).map((line, index) => (
            <li
              key={index}
              className='hairline-b border-border flex h-11 items-center text-[13px] transition-colors last:border-b-0'
            >
              {line}
            </li>
          ))}
        </ul>
      </section>
      {isCreating && (
        <>
          <div
            className={VEIL}
            onClick={() => setPhone({ ...phone, isCreating: false })}
          />
          <div
            className='absolute inset-x-0 bottom-20 z-20 flex flex-col items-center gap-2'
            role='group'
            aria-label='Create'
          >
            {CREATIONS.map(({ name, icon: Icon }, index) => (
              <button
                key={name}
                type='button'
                className={CHOICE}
                style={delayStyleOf(index)}
                onClick={() => setPhone(createdOf(phone, index))}
              >
                <Icon />
                {name}
              </button>
            ))}
          </div>
        </>
      )}
      <nav aria-label='Main' className={BAR}>
        <PlaceTab index={0} isCurrent={place === 0} onVisit={visit} />
        <PlaceTab index={1} isCurrent={place === 1} onVisit={visit} />
        <button
          type='button'
          id={createId}
          aria-label={createLabelOf(isCreating)}
          aria-expanded={isCreating}
          className={CREATE}
          onClick={() => setPhone({ ...phone, isCreating: !isCreating })}
        >
          <PlusIcon />
        </button>
        <PlaceTab
          index={INBOX}
          isCurrent={place === INBOX}
          unread={unread}
          onVisit={visit}
        />
        <PlaceTab index={3} isCurrent={place === 3} onVisit={visit} />
      </nav>
    </div>
  );
}

import {
  CheckIcon,
  ChevronDownIcon,
  HashIcon,
  SearchIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Input } from '@/registry/ndeko/ui/input';

import { ME, PEOPLE } from './data';
import { focusLater, holdTyping } from './dom';
import {
  goToHit,
  hitsOf,
  PRESENCE_NAMES,
  PRESENCES,
  previewOf,
  roomLabelOf,
  show,
  type Room,
} from './model';
import { Face, PRESENCE_TONES } from './parts';
import type { Store } from './store';

const ROW =
  'flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-md px-2 text-start text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25';

const PROFILE =
  'hover:bg-foreground/[0.04] focus-visible:ring-ring/25 flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg p-2 text-start outline-none transition-colors duration-150 focus-visible:ring-[3px]';

function rowToneOf(isOpen: boolean, isUnread: boolean) {
  if (isOpen) {
    return 'bg-foreground/[0.07] font-medium';
  }
  if (isUnread) {
    return 'font-semibold hover:bg-foreground/[0.04]';
  }
  return 'text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground';
}

function currentOf(isOpen: boolean) {
  if (isOpen) {
    return 'page';
  }
  return undefined;
}

function RoomRow({ store, room }: { store: Store; room: Room }) {
  const { chat, act } = store;
  const isOpen = chat.open === room.id;
  const isUnread = room.unread > 0;

  function showRoom() {
    act((chat) => show(chat, room.id));
    focusLater('[aria-label="Back to the channels"]');
  }

  return (
    <li>
      <button
        type='button'
        aria-current={currentOf(isOpen)}
        className={cn(ROW, 'h-9', rowToneOf(isOpen, isUnread))}
        onClick={showRoom}
      >
        {room.person === null && (
          <HashIcon className='text-muted-foreground mx-1 size-4 shrink-0' />
        )}
        {room.person !== null && (
          <Face store={store} person={room.person} className='size-6' />
        )}
        <span className='min-w-0 flex-1 truncate'>{room.name}</span>
        {isUnread && (
          <span className='bg-primary text-primary-foreground grid h-4.5 min-w-4.5 place-items-center rounded-full px-1 text-[11px] font-medium tabular-nums'>
            {room.unread}
            <span className='sr-only'> unread</span>
          </span>
        )}
      </button>
    </li>
  );
}

function Profile({ store }: { store: Store }) {
  const { chat, act } = store;
  const presenceName = PRESENCE_NAMES[chat.presence];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={PROFILE}
        aria-label={`Change your status, now ${presenceName}`}
      >
        <Face store={store} person={ME} className='size-8' />
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='truncate text-[13px] font-medium'>
            {PEOPLE[ME].name}
          </span>
          <span className='text-muted-foreground truncate text-xs'>
            {presenceName}
          </span>
        </span>
        <ChevronDownIcon className='text-muted-foreground size-4 shrink-0' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-52'>
        {PRESENCES.map((presence) => (
          <DropdownMenuItem
            key={presence}
            onClick={() => act((chat) => ({ ...chat, presence }))}
          >
            <span
              className={cn('size-2 rounded-full', PRESENCE_TONES[presence])}
            />
            <span className='flex-1'>{PRESENCE_NAMES[presence]}</span>
            {presence === chat.presence && <CheckIcon />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type RoomGroupProps = {
  store: Store;
  title: string;
  rooms: readonly Room[];
};

function RoomGroup({ store, title, rooms }: RoomGroupProps) {
  return (
    <nav aria-label={title} className='flex flex-col gap-1'>
      <h2 className='text-muted-foreground px-2 text-xs font-medium'>
        {title}
      </h2>
      <ul className='flex flex-col gap-px'>
        {rooms.map((room) => (
          <RoomRow key={room.id} store={store} room={room} />
        ))}
      </ul>
    </nav>
  );
}

function Hits({ store }: { store: Store }) {
  const { chat, act } = store;
  const hits = hitsOf(chat);
  if (hits.length === 0) {
    return (
      <p className='text-muted-foreground px-2 py-10 text-center text-[13px] text-balance'>
        No message matches. Try a name or fewer words.
      </p>
    );
  }

  return (
    <ul aria-label='Found messages' className='flex flex-col gap-px'>
      {hits.map((hit) => (
        <li key={hit.id}>
          <button
            type='button'
            className={cn(ROW, 'hover:bg-foreground/[0.04] items-start py-2')}
            onClick={() => act((chat) => goToHit(chat, hit.id))}
          >
            <Avatar
              seed={PEOPLE[hit.author].name}
              className='size-6 shrink-0'
            />
            <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
              <span className='text-muted-foreground truncate text-xs'>
                {`${PEOPLE[hit.author].name} in ${roomLabelOf(chat, hit.room)}`}
              </span>
              <span className='line-clamp-2'>{previewOf(hit)}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Sidebar({ store }: { store: Store }) {
  const { chat, act } = store;
  const channels = chat.rooms.filter((room) => room.person === null);
  const direct = chat.rooms.filter((room) => room.person !== null);
  const isSearching = chat.query.trim() !== '';

  function press(event: React.KeyboardEvent) {
    holdTyping(event);
    if (event.key === 'Escape') {
      act((chat) => ({ ...chat, query: '' }));
    }
  }

  return (
    <div className='flex min-h-0 w-full flex-1 flex-col gap-4 p-3'>
      <Profile store={store} />
      <div role='search' className='relative'>
        <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
        <Input
          type='search'
          data-chat-search='true'
          aria-label='Search messages and people'
          placeholder='Search messages'
          className='ps-8'
          value={chat.query}
          onValueChange={(query) => act((chat) => ({ ...chat, query }))}
          onKeyDown={press}
        />
      </div>
      <div className='-mx-1 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-1'>
        {isSearching && <Hits store={store} />}
        {!isSearching && (
          <>
            <RoomGroup store={store} title='Channels' rooms={channels} />
            <RoomGroup store={store} title='Direct messages' rooms={direct} />
          </>
        )}
      </div>
    </div>
  );
}

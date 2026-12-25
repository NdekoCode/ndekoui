'use client';

import { useState } from 'react';

import {
  BellIcon,
  BellOffIcon,
  CheckCheckIcon,
  HashIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/registry/ndeko/ui/sidebar';

import { BrandRow, DemoFrame, PageBar } from './_parts/demo';

type Presence = 'Online' | 'Away' | 'Offline';

const PRESENCE_DOT: Record<Presence, string> = {
  Online: 'bg-success',
  Away: 'bg-warning',
  Offline: 'bg-muted-foreground/60',
};

type Note = {
  author: string;
  text: string;
};

type Room = {
  id: string;
  name: string;
  presence?: Presence;
  topic: string;
  unread: number;
  notes: Note[];
};

const CHANNELS: Room[] = [
  {
    id: 'general',
    name: 'general',
    topic: 'News for everyone',
    unread: 0,
    notes: [
      { author: 'Naomi Adler', text: 'The store opens at 8 on Monday.' },
      { author: 'Ilan Brook', text: 'I will bring the keys.' },
    ],
  },
  {
    id: 'warehouse',
    name: 'warehouse',
    topic: 'Stock, parcels and returns',
    unread: 5,
    notes: [
      {
        author: 'Rosa Lind',
        text: 'Shelf 14 is counted, two boxes missing.',
      },
      { author: 'Ilan Brook', text: 'One is on the packing table.' },
    ],
  },
  {
    id: 'design',
    name: 'design',
    topic: 'Catalogue and photos',
    unread: 1,
    notes: [{ author: 'Mika Sorel', text: 'The autumn cover has a new crop.' }],
  },
  {
    id: 'suppliers',
    name: 'suppliers',
    topic: 'Calls and price lists',
    unread: 0,
    notes: [
      { author: 'Naomi Adler', text: 'Kestrel moved the call to 13:30.' },
    ],
  },
  {
    id: 'random',
    name: 'random',
    topic: 'Anything else',
    unread: 12,
    notes: [{ author: 'Mika Sorel', text: 'Who left a cactus on my desk?' }],
  },
];

const PEOPLE: Room[] = [
  {
    id: 'rosa',
    name: 'Rosa Lind',
    presence: 'Online',
    topic: 'Photo and studio',
    unread: 2,
    notes: [
      {
        author: 'Rosa Lind',
        text: 'Can you look at the last three photos?',
      },
      { author: 'Rosa Lind', text: 'The blue one is my favourite.' },
    ],
  },
  {
    id: 'ilan',
    name: 'Ilan Brook',
    presence: 'Online',
    topic: 'Warehouse',
    unread: 0,
    notes: [{ author: 'Ilan Brook', text: 'Thanks for the list.' }],
  },
  {
    id: 'mika',
    name: 'Mika Sorel',
    presence: 'Away',
    topic: 'Design',
    unread: 0,
    notes: [{ author: 'Mika Sorel', text: 'Back after lunch.' }],
  },
  {
    id: 'tove',
    name: 'Tove Amsel',
    presence: 'Offline',
    topic: 'Accounting',
    unread: 0,
    notes: [{ author: 'Tove Amsel', text: 'The invoices are filed.' }],
  },
];

const ROOMS = [...CHANNELS, ...PEOPLE];

const ROOM_IDS = ROOMS.map((room) => room.id);

function roomOf(id: string) {
  const found = ROOMS.find((room) => room.id === id);
  return found ?? ROOMS[0];
}

function unreadOf(room: Room, readIds: string[]) {
  if (readIds.includes(room.id)) {
    return 0;
  }
  return room.unread;
}

function totalOf(readIds: string[], mutedIds: string[]) {
  const heard = ROOMS.filter((room) => !mutedIds.includes(room.id));
  return heard.reduce((total, room) => total + unreadOf(room, readIds), 0);
}

function toggled(mutedIds: string[], id: string) {
  if (mutedIds.includes(id)) {
    return mutedIds.filter((mutedId) => mutedId !== id);
  }
  return [...mutedIds, id];
}

function muteLabelOf(isMuted: boolean) {
  if (isMuted) {
    return 'Unmute';
  }
  return 'Mute';
}

function nameClassOf(isLoud: boolean, isMuted: boolean) {
  if (isMuted) {
    return 'text-muted-foreground min-w-0 flex-1 truncate font-normal opacity-70';
  }
  if (isLoud) {
    return 'min-w-0 flex-1 truncate font-semibold';
  }
  return 'text-muted-foreground min-w-0 flex-1 truncate font-normal';
}

function summaryOf(total: number) {
  if (total === 0) {
    return 'All caught up';
  }
  if (total === 1) {
    return '1 unread message';
  }
  return `${total} unread messages`;
}

const COUNT =
  'bg-primary text-primary-foreground pointer-events-none absolute top-1.5 right-2 flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-medium tabular-nums transition-opacity duration-150 group-focus-within/menu-item:opacity-0 group-hover/menu-item:opacity-0 pointer-coarse:right-9 pointer-coarse:opacity-100!';

const PRESENCE =
  'ring-sidebar absolute -right-0.5 -bottom-0.5 size-2 rounded-full ring-2';

type RoomMarkProps = {
  room: Room;
};

function RoomMark({ room }: RoomMarkProps) {
  if (!room.presence) {
    return <HashIcon />;
  }
  return (
    <span className='relative flex shrink-0'>
      <Avatar seed={room.name} className='size-5' />
      <span className={cn(PRESENCE, PRESENCE_DOT[room.presence])}>
        <span className='sr-only'>{room.presence}</span>
      </span>
    </span>
  );
}

type RoomListProps = {
  label: string;
  rooms: Room[];
  active: string;
  readIds: string[];
  mutedIds: string[];
  onOpen: (id: string) => void;
  onMute: (id: string) => void;
};

function RoomList({
  label,
  rooms,
  active,
  readIds,
  mutedIds,
  onOpen,
  onMute,
}: RoomListProps) {
  return (
    <SidebarGroup className='py-1'>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarMenu>
        {rooms.map((room) => (
          <RoomRow
            key={room.id}
            room={room}
            isActive={active === room.id}
            isMuted={mutedIds.includes(room.id)}
            unread={unreadOf(room, readIds)}
            onOpen={() => onOpen(room.id)}
            onMute={() => onMute(room.id)}
          />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

type RoomRowProps = {
  room: Room;
  isActive: boolean;
  isMuted: boolean;
  unread: number;
  onOpen: () => void;
  onMute: () => void;
};

function RoomRow({
  room,
  isActive,
  isMuted,
  unread,
  onOpen,
  onMute,
}: RoomRowProps) {
  const hasCount = unread > 0 && !isMuted;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={isActive} className='pr-9' onClick={onOpen}>
        <RoomMark room={room} />
        <span className={nameClassOf(hasCount, isMuted)}>{room.name}</span>
        {isMuted && <BellOffIcon className='size-3.5' />}
      </SidebarMenuButton>
      {hasCount && (
        <span className={COUNT}>
          {unread}
          <span className='sr-only'> unread</span>
        </span>
      )}
      <SidebarMenuAction
        label={`${muteLabelOf(isMuted)} ${room.name}`}
        showsOnHover
        pressed={isMuted}
        onClick={onMute}
      >
        {isMuted && <BellIcon />}
        {!isMuted && <BellOffIcon />}
      </SidebarMenuAction>
    </SidebarMenuItem>
  );
}

type RoomPaneProps = {
  room: Room;
};

function RoomPane({ room }: RoomPaneProps) {
  return (
    <>
      <PageBar title={room.name}>
        <span className='text-muted-foreground hidden truncate text-xs sm:block'>
          {room.topic}
        </span>
      </PageBar>
      <ul className='flex flex-1 flex-col justify-end gap-4 overflow-y-auto px-4 pb-5'>
        {room.notes.map((note) => (
          <li key={note.text} className='flex gap-2.5'>
            <Avatar seed={note.author} className='size-7' />
            <div className='min-w-0'>
              <p className='text-[13px] font-medium'>{note.author}</p>
              <p className='text-[13px]'>{note.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Sidebar15() {
  const [active, setActive] = useState('general');
  const [readIds, setReadIds] = useState<string[]>([]);
  const [mutedIds, setMutedIds] = useState(['random']);
  const total = totalOf(readIds, mutedIds);
  const summary = summaryOf(total);

  function openRoom(id: string) {
    setActive(id);
    if (!readIds.includes(id)) {
      setReadIds([...readIds, id]);
    }
  }

  function toggleMute(id: string) {
    setMutedIds(toggled(mutedIds, id));
  }

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar label='Team rooms'>
          <SidebarHeader>
            <BrandRow name='Halden' />
            <div className='flex h-7 items-center justify-between gap-2 px-2'>
              <p className='text-muted-foreground truncate text-xs'>
                {summary}
              </p>
              <Button
                variant='ghost'
                size='icon-sm'
                className='text-muted-foreground -mr-1'
                disabled={total === 0}
                aria-label='Mark everything as read'
                onClick={() => setReadIds(ROOM_IDS)}
              >
                <CheckCheckIcon />
              </Button>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <RoomList
              label='Channels'
              rooms={CHANNELS}
              active={active}
              readIds={readIds}
              mutedIds={mutedIds}
              onOpen={openRoom}
              onMute={toggleMute}
            />
            <RoomList
              label='Direct messages'
              rooms={PEOPLE}
              active={active}
              readIds={readIds}
              mutedIds={mutedIds}
              onOpen={openRoom}
              onMute={toggleMute}
            />
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <RoomPane room={roomOf(active)} />
        </SidebarInset>
      </SidebarProvider>
      <LiveRegion message={summary} />
    </DemoFrame>
  );
}

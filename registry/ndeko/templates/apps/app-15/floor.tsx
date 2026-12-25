'use client';

import {
  CoffeeIcon,
  LeafIcon,
  LockIcon,
  PhoneIcon,
  VolumeXIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import { ROOMS } from './data';
import { Face } from './face';
import {
  headCountOf,
  ME,
  peopleIn,
  peopleTextOf,
  withSelected,
  type Office,
  type OfficeProps,
  type Room,
  type RoomId,
} from './model';

const ROOM =
  'bg-card focus-visible:ring-ring/25 flex cursor-pointer flex-col items-start gap-2 overflow-hidden rounded-xl p-3 text-left outline-none transition-[background-color,box-shadow] duration-200 focus-visible:ring-[3px] @3xl/floor:absolute @3xl/floor:top-(--y) @3xl/floor:left-(--x) @3xl/floor:h-(--h) @3xl/floor:w-(--w)';

const PERSON =
  'transition-[opacity,scale] duration-300 starting:scale-75 starting:opacity-0 motion-reduce:transition-none';

const ROOM_ICONS: Partial<Record<RoomId, Icon>> = {
  library: VolumeXIcon,
  focus: LockIcon,
  kitchen: CoffeeIcon,
  garden: LeafIcon,
};

type RoomStyle = React.CSSProperties &
  Record<'--x' | '--y' | '--w' | '--h', string>;

function roomStyleOf(room: Room): RoomStyle {
  const [left, top, width, height] = room.place;
  return {
    '--x': `${left}%`,
    '--y': `${top}%`,
    '--w': `${width}%`,
    '--h': `${height}%`,
  };
}

function roomLookOf(isSelected: boolean) {
  if (isSelected) {
    return 'ring-primary shadow-[0_1px_2px_rgb(0_0_0/0.04)] ring-2';
  }
  return 'hairline-ring ring-border hover:bg-foreground/[0.02]';
}

type RoomTileProps = {
  room: Room;
  office: Office;
  onSelect: () => void;
};

function RoomTile({ room, office, onSelect }: RoomTileProps) {
  const RoomIcon = ROOM_ICONS[room.id];
  const isMine = office.myRoom === room.id;
  const isSelected = office.selected === room.id;
  const hasCall = isMine && office.call !== null;

  return (
    <button
      type='button'
      data-room={room.name}
      style={roomStyleOf(room)}
      aria-pressed={isSelected}
      onClick={onSelect}
      className={cn(ROOM, roomLookOf(isSelected))}
    >
      <span className='flex w-full items-center gap-1.5 text-[13px] font-medium'>
        <span className='truncate'>{room.name}</span>
        <span
          aria-hidden='true'
          className='text-muted-foreground [&_svg]:size-3.5'
        >
          {RoomIcon && <RoomIcon />}
        </span>
        {hasCall && <PhoneIcon className='text-primary-ink ml-auto size-3.5' />}
      </span>
      <span className='text-muted-foreground -mt-2 text-xs tabular-nums'>
        {peopleTextOf(headCountOf(office, room.id))}
      </span>
      <span className='flex flex-wrap gap-1.5 @3xl/floor:my-auto'>
        {isMine && (
          <span className={cn('ring-primary rounded-full ring-2', PERSON)}>
            <Face name={ME} status={office.status} className='size-9' />
          </span>
        )}
        {peopleIn(office, room.id).map((person) => (
          <span key={person.id} title={person.name} className={PERSON}>
            <Face
              name={person.name}
              status={person.status}
              className='size-9'
            />
          </span>
        ))}
      </span>
    </button>
  );
}

export function Floor({ office, setOffice }: OfficeProps) {
  function select(room: RoomId) {
    setOffice((current) => withSelected(current, room));
  }

  return (
    <div className='@container/floor min-h-0 flex-1 overflow-y-auto p-3'>
      <div
        role='group'
        aria-label='Floor plan'
        className='relative grid gap-2 @lg/floor:grid-cols-2 @3xl/floor:block @3xl/floor:h-full @3xl/floor:min-h-[30rem]'
      >
        {ROOMS.map((room) => (
          <RoomTile
            key={room.id}
            room={room}
            office={office}
            onSelect={() => select(room.id)}
          />
        ))}
      </div>
    </div>
  );
}

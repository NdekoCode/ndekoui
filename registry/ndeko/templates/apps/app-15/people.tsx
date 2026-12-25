'use client';

import { SearchIcon } from '@/registry/ndeko/lib/icons';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Input } from '@/registry/ndeko/ui/input';

import { Face } from './face';
import {
  foundPeopleOf,
  roomOf,
  STATUS_LABELS,
  withSelected,
  type OfficeProps,
  type Person,
  type RoomId,
} from './model';

const ROW =
  'hover:bg-foreground/5 focus-visible:ring-ring/25 flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-inset';

type PersonRowProps = {
  person: Person;
  onSelect: () => void;
};

function PersonRow({ person, onSelect }: PersonRowProps) {
  return (
    <li>
      <button type='button' onClick={onSelect} className={ROW}>
        <Face name={person.name} status={person.status} />
        <span className='min-w-0 flex-1'>
          <span className='block truncate text-[13px] font-medium'>
            {person.name}
          </span>
          <span className='text-muted-foreground block truncate text-xs'>
            {roomOf(person.room).name}, {person.doing}
          </span>
        </span>
        <span className='sr-only'>{STATUS_LABELS[person.status]}</span>
      </button>
    </li>
  );
}

export function People({ office, setOffice }: OfficeProps) {
  const people = foundPeopleOf(office);

  function changeQuery(query: string) {
    setOffice((current) => ({ ...current, query }));
  }

  function select(room: RoomId) {
    setOffice((current) => withSelected(current, room));
  }

  return (
    <div className='flex min-h-0 flex-1 flex-col gap-2'>
      <div
        onKeyDown={(event) => event.stopPropagation()}
        className='relative px-1'
      >
        <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2' />
        <Input
          type='search'
          aria-label='Find someone'
          placeholder='Find someone'
          value={office.query}
          onValueChange={changeQuery}
          className='pl-8'
        />
      </div>
      {people.length === 0 && (
        <EmptyState
          title='Nobody by that name'
          description='Try a first name or a team.'
        />
      )}
      <ul className='flex min-h-0 flex-1 flex-col gap-px overflow-y-auto px-1 pb-2'>
        {people.map((person) => (
          <PersonRow
            key={person.id}
            person={person}
            onSelect={() => select(person.room)}
          />
        ))}
      </ul>
    </div>
  );
}

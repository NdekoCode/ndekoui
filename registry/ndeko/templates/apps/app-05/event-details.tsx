import { toast } from 'sonner';

import {
  ClockIcon,
  MapPinIcon,
  PencilIcon,
  TrashIcon,
  UsersIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
} from '@/registry/ndeko/ui/popover';

import { calendarDotOf, CALENDARS } from './data';
import { longDateOf } from './dates';
import { focusLater, holdTyping } from './dom';
import {
  deleteEvent,
  edit,
  restore,
  timeSpanOf,
  type AgendaEvent,
} from './model';
import type { Store } from './store';

const FACT =
  'text-muted-foreground flex items-start gap-2 text-[13px] [&>svg]:mt-0.5 [&>svg]:size-3.5 [&>svg]:shrink-0';

type EventDetailsProps = {
  store: Store;
  event: AgendaEvent;
};

export function EventDetails({ store, event }: EventDetailsProps) {
  const { act } = store;

  function deleteThis() {
    act((agenda) => deleteEvent(agenda, event));
    toast('Event deleted', {
      action: {
        label: 'Undo',
        onClick: () => act((agenda) => restore(agenda, event)),
      },
    });
  }

  function editThis() {
    act((agenda) => edit(agenda, event.id));
    focusLater('[data-event-title]');
  }

  return (
    <PopoverContent
      className='w-72'
      onKeyDown={holdTyping}
      onPointerDown={(press) => press.stopPropagation()}
    >
      <div className='flex flex-col gap-3'>
        <div className='flex flex-col gap-1'>
          <p className='text-muted-foreground flex items-center gap-1.5 text-xs'>
            <span
              className='size-2 rounded-full'
              style={calendarDotOf(event.calendar)}
            />
            {CALENDARS[event.calendar].name}
          </p>
          <PopoverTitle className='text-[15px] font-semibold text-balance break-words'>
            {event.title}
          </PopoverTitle>
          <PopoverDescription className='text-[13px]'>
            {longDateOf(event.day)}
          </PopoverDescription>
        </div>
        <div className='flex flex-col gap-1.5'>
          <p className={FACT}>
            <ClockIcon />
            <span className='tabular-nums'>{timeSpanOf(event)}</span>
          </p>
          {event.place && (
            <p className={FACT}>
              <MapPinIcon />
              <span className='min-w-0 break-words'>{event.place}</span>
            </p>
          )}
          {event.guests.length > 0 && (
            <p className={FACT}>
              <UsersIcon />
              <span className='min-w-0'>{event.guests.join(', ')}</span>
            </p>
          )}
        </div>
        <div className='flex justify-end gap-1.5'>
          <Button variant='ghost' size='sm' onClick={deleteThis}>
            <TrashIcon />
            Delete
          </Button>
          <Button variant='outline' size='sm' onClick={editThis}>
            <PencilIcon />
            Edit event
          </Button>
        </div>
      </div>
    </PopoverContent>
  );
}

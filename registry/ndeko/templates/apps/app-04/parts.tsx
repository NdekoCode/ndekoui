import {
  CheckIcon,
  HeartIcon,
  SmileIcon,
  ThumbsUpIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';

import { PEOPLE } from './data';
import {
  PRESENCE_NAMES,
  presenceOf,
  type Presence,
  type ReactionKind,
} from './model';
import type { Store } from './store';

export const REACTION_ICONS: Record<ReactionKind, Icon> = {
  like: ThumbsUpIcon,
  love: HeartIcon,
  smile: SmileIcon,
  done: CheckIcon,
};

export const PRESENCE_TONES: Record<Presence, string> = {
  active: 'bg-success',
  away: 'bg-warning',
  busy: 'bg-destructive',
  offline: 'bg-muted-foreground/50',
};

type FaceProps = {
  store: Store;
  person: number;
  className: string;
};

export function Face({ store, person, className }: FaceProps) {
  const presence = presenceOf(store.chat, person);

  return (
    <span className='relative h-fit shrink-0'>
      <Avatar seed={PEOPLE[person].name} className={className} />
      <span
        className={cn(
          'ring-background absolute -end-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 transition-colors duration-150',
          PRESENCE_TONES[presence]
        )}
      >
        <span className='sr-only'>{PRESENCE_NAMES[presence]}</span>
      </span>
    </span>
  );
}

export function TypingNote({ name }: { name: string | undefined }) {
  return (
    <p role='status' className='text-muted-foreground h-5 px-1 text-xs'>
      {name && (
        <span className='transition-opacity duration-150 starting:opacity-0'>
          {name} is typing
        </span>
      )}
    </p>
  );
}

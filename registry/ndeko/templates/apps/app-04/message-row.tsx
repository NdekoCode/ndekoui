import {
  MessageSquareIcon,
  SmileIcon,
  TrashIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button, buttonVariants } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

import { ROOM_FIELD, THREAD_FIELD } from './composer';
import { ME, PEOPLE } from './data';
import { focusLater } from './dom';
import {
  deleteMessage,
  namesOf,
  openThread,
  react,
  REACTION_NAMES,
  REACTIONS,
  repliesTo,
  textPartsOf,
  type Message,
  type Reaction,
  type ReactionKind,
  type TextPart,
} from './model';
import { Face, REACTION_ICONS } from './parts';
import type { Store } from './store';
import { VoiceBubble } from './voice-bubble';

const ROW =
  'group/message relative flex gap-3 rounded-lg px-3 transition-colors duration-200 hover:bg-foreground/[0.025]';

const TOOLS =
  'bg-popover hairline-ring ring-border absolute -top-3 right-3 z-10 flex rounded-full p-0.5 opacity-0 shadow-[0_2px_8px_-2px_rgb(0_0_0/0.16)] transition-opacity duration-150 group-focus-within/message:opacity-100 group-hover/message:opacity-100 has-aria-expanded:opacity-100 pointer-coarse:opacity-100';

const REACTION =
  'inline-flex h-6 cursor-pointer items-center gap-1 rounded-full px-2 text-xs tabular-nums outline-none transition-[background-color,scale,opacity] duration-150 active:scale-[0.97] focus-visible:ring-[3px] focus-visible:ring-ring/25 starting:opacity-0 [&>svg]:size-3.5';

function reactionToneOf(isMine: boolean) {
  if (isMine) {
    return 'bg-primary/10 text-primary-ink';
  }
  return 'bg-foreground/[0.05] text-muted-foreground hover:bg-foreground/[0.08]';
}

function rowToneOf(isFound: boolean, isGrouped: boolean) {
  if (isFound) {
    return 'bg-primary/10 hover:bg-primary/10 py-2';
  }
  if (isGrouped) {
    return 'py-0.5 pointer-coarse:mt-2 pointer-coarse:pt-6';
  }
  return 'mt-2 py-1.5';
}

function showThread(store: Store, id: number) {
  store.act((chat) => openThread(chat, id));
  focusLater('[data-sheet-close="thread"]');
}

function ReactionItem({
  kind,
  onPick,
}: {
  kind: ReactionKind;
  onPick: () => void;
}) {
  const ReactionIcon = REACTION_ICONS[kind];

  return (
    <DropdownMenuItem onClick={onPick}>
      <ReactionIcon />
      {REACTION_NAMES[kind]}
    </DropdownMenuItem>
  );
}

type ToolsProps = {
  store: Store;
  id: number;
  isMine: boolean;
  hasThread: boolean;
};

function Tools({ store, id, isMine, hasThread }: ToolsProps) {
  const { act } = store;

  function deleteMine() {
    act((chat) => deleteMessage(chat, id));
    if (hasThread) {
      focusLater(ROOM_FIELD);
      return;
    }
    focusLater(THREAD_FIELD);
  }

  return (
    <div role='group' aria-label='Message actions' className={TOOLS}>
      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(
            buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
            'size-7 rounded-full'
          )}
          aria-label='Add a reaction'
        >
          <SmileIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-36'>
          {REACTIONS.map((kind) => (
            <ReactionItem
              key={kind}
              kind={kind}
              onPick={() => act((chat) => react(chat, id, kind))}
            />
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {hasThread && (
        <Button
          variant='ghost'
          size='icon-sm'
          className='size-7 rounded-full'
          aria-label='Reply in a thread'
          onClick={() => showThread(store, id)}
        >
          <MessageSquareIcon />
        </Button>
      )}
      {isMine && (
        <Button
          variant='ghost'
          size='icon-sm'
          className='size-7 rounded-full'
          aria-label='Delete my message'
          onClick={deleteMine}
        >
          <TrashIcon />
        </Button>
      )}
    </div>
  );
}

type ReactionButtonProps = {
  reaction: Reaction;
  onToggle: () => void;
};

function ReactionButton({ reaction, onToggle }: ReactionButtonProps) {
  const { kind, people } = reaction;
  const ReactionIcon = REACTION_ICONS[kind];
  const isMine = people.includes(ME);
  const names = namesOf(people);

  return (
    <button
      type='button'
      aria-pressed={isMine}
      aria-label={`${REACTION_NAMES[kind]}, ${names}`}
      title={names}
      className={cn(REACTION, reactionToneOf(isMine))}
      onClick={onToggle}
    >
      <ReactionIcon />
      {people.length}
    </button>
  );
}

function Part({ part }: { part: TextPart }) {
  if (part.isMention) {
    return (
      <span className='bg-primary/10 text-primary-ink rounded-sm px-0.5 font-medium'>
        {part.text}
      </span>
    );
  }
  return <span>{part.text}</span>;
}

function Words({ text }: { text: string }) {
  return (
    <p className='text-[15px] leading-6 text-pretty break-words whitespace-pre-wrap'>
      {textPartsOf(text).map((part, index) => (
        <Part key={index} part={part} />
      ))}
    </p>
  );
}

type MessageRowProps = {
  store: Store;
  message: Message;
  isGrouped: boolean;
  hasThread?: boolean;
};

export function MessageRow({
  store,
  message,
  isGrouped,
  hasThread = false,
}: MessageRowProps) {
  const { chat, act } = store;
  const { id, author, body, reactions } = message;
  const isFound = chat.found === id;
  const replyCount = repliesTo(chat, id).length;
  const showsReplies = hasThread && replyCount > 0;

  return (
    <li data-message={id} className={cn(ROW, rowToneOf(isFound, isGrouped))}>
      {isGrouped && <span className='w-8 shrink-0' />}
      {!isGrouped && <Face store={store} person={author} className='size-8' />}
      <div className='min-w-0 flex-1'>
        {!isGrouped && (
          <p className='flex items-baseline gap-2'>
            <span className='truncate text-[13px] font-semibold'>
              {PEOPLE[author].name}
            </span>
            <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
              {message.time}
            </span>
          </p>
        )}
        {body.kind === 'text' && <Words text={body.text} />}
        {body.kind === 'voice' && <VoiceBubble store={store} id={id} />}
        {reactions.length > 0 && (
          <div className='flex flex-wrap gap-1 pt-1.5'>
            {reactions.map((reaction) => (
              <ReactionButton
                key={reaction.kind}
                reaction={reaction}
                onToggle={() => act((chat) => react(chat, id, reaction.kind))}
              />
            ))}
          </div>
        )}
        {showsReplies && (
          <button
            type='button'
            className='text-primary-ink focus-visible:ring-ring/25 mt-1 inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-md text-xs font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-[3px]'
            onClick={() => showThread(store, id)}
          >
            <MessageSquareIcon className='size-3.5' />
            {countOf(replyCount, 'reply', 'replies')}
          </button>
        )}
      </div>
      <Tools
        store={store}
        id={id}
        isMine={author === ME}
        hasThread={hasThread}
      />
    </li>
  );
}

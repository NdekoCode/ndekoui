'use client';

import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  GripVerticalIcon,
  Heading2Icon,
  ListChecksIcon,
  ListIcon,
  TrashIcon,
  TypeIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { buttonVariants } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

import type { BlockKind } from './data';
import {
  blockField,
  focusLater,
  hasCommand,
  holdTyping,
  type Caret,
} from './dom';
import {
  BLOCK_KINDS,
  changeKind,
  erase,
  KIND_NAMES,
  moveBlock,
  neighbourOf,
  removeBlock,
  split,
  toggleDone,
  write,
  type Block,
  type BlockChange,
} from './model';
import type { Store } from './store';

const FIELD = 'col-start-1 row-start-1 min-w-0 break-words whitespace-pre-wrap';

const TRIGGER = cn(
  buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
  'text-muted-foreground size-6 rounded-md opacity-0 transition-opacity duration-150 group-focus-within/block:opacity-100 group-hover/block:opacity-100 aria-expanded:opacity-100 pointer-coarse:opacity-60'
);

export const KIND_ICONS: Record<BlockKind, Icon> = {
  text: TypeIcon,
  heading: Heading2Icon,
  todo: ListChecksIcon,
  bullet: ListIcon,
};

const TYPE: Record<BlockKind, string> = {
  heading: 'pt-3 pb-0.5 text-lg leading-7 font-semibold',
  text: 'py-1 text-[15px] leading-6',
  todo: 'py-0.5 text-[15px] leading-6',
  bullet: 'py-0.5 text-[15px] leading-6',
};

const LEAD_PLACE: Record<BlockKind, string> = {
  heading: 'pt-3',
  text: 'pt-0.5',
  todo: 'pt-0',
  bullet: 'pt-0',
};

const HINTS: Record<BlockKind, string> = {
  text: 'Write something, or start with # - []',
  heading: 'Heading',
  todo: 'To do',
  bullet: 'List item',
};

function doneToneOf(isDone: boolean) {
  if (isDone) {
    return 'text-muted-foreground line-through decoration-foreground/30';
  }
  return 'text-foreground';
}

function goTo(id: number | null, caret: Caret) {
  if (id !== null) {
    focusLater(blockField(id), caret);
  }
}

function commit({ act }: Store, change: BlockChange, caret: Caret) {
  act(() => change.notebook);
  goTo(change.target, caret);
}

function carry({ act }: Store, id: number, by: -1 | 1) {
  act((notebook) => moveBlock(notebook, id, by));
  goTo(id, 'kept');
}

type FieldEvent = React.KeyboardEvent<HTMLTextAreaElement>;

function crossEdge(store: Store, block: Block, by: -1 | 1, event: FieldEvent) {
  const caret = event.currentTarget.selectionStart;
  const isAtStart = by === -1 && caret === 0;
  const isAtEnd = by === 1 && caret >= block.text.length;
  if (isAtStart || isAtEnd) {
    goTo(neighbourOf(store.notebook, block.id, by), 'end');
  }
}

function pressEnter(store: Store, id: number, event: FieldEvent) {
  if (hasCommand(event)) {
    store.act((notebook) => toggleDone(notebook, id));
    return;
  }
  if (event.shiftKey) {
    return;
  }
  event.preventDefault();
  const caret = event.currentTarget.selectionStart;
  commit(store, split(store.notebook, id, caret), 'start');
}

function pressArrow(store: Store, block: Block, by: -1 | 1, event: FieldEvent) {
  if (event.altKey) {
    carry(store, block.id, by);
    return;
  }
  crossEdge(store, block, by, event);
}

function pressBackspace(store: Store, block: Block, event: FieldEvent) {
  if (block.text !== '') {
    return;
  }
  event.preventDefault();
  commit(store, erase(store.notebook, block.id), 'end');
}

function pressKey(store: Store, block: Block, event: FieldEvent) {
  holdTyping(event);
  if (event.nativeEvent.isComposing) {
    return;
  }
  switch (event.key) {
    case 'Enter':
      pressEnter(store, block.id, event);
      return;
    case 'Backspace':
      pressBackspace(store, block, event);
      return;
    case 'ArrowUp':
      pressArrow(store, block, -1, event);
      return;
    case 'ArrowDown':
      pressArrow(store, block, 1, event);
      return;
  }
}

type BlockMenuProps = {
  store: Store;
  id: number;
  kind: BlockKind;
};

function BlockMenu({ store, id, kind }: BlockMenuProps) {
  const { act } = store;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={TRIGGER}
        aria-label={`Change this ${KIND_NAMES[kind]} block`}
      >
        <GripVerticalIcon className='size-3.5' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-48'>
        {BLOCK_KINDS.map((choice) => {
          const KindIcon = KIND_ICONS[choice];
          return (
            <DropdownMenuItem
              key={choice}
              onClick={() =>
                act((notebook) => changeKind(notebook, id, choice))
              }
            >
              <KindIcon />
              <span className='flex-1'>{KIND_NAMES[choice]}</span>
              {choice === kind && <CheckIcon />}
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => act((notebook) => moveBlock(notebook, id, -1))}
        >
          <ArrowUpIcon />
          Move up
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => act((notebook) => moveBlock(notebook, id, 1))}
        >
          <ArrowDownIcon />
          Move down
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant='destructive'
          onClick={() => act((notebook) => removeBlock(notebook, id).notebook)}
        >
          <TrashIcon />
          Delete block
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type BlockRowProps = {
  store: Store;
  block: Block;
  isLocked: boolean;
};

export function BlockRow({ store, block, isLocked }: BlockRowProps) {
  const { act } = store;
  const { id, kind, text } = block;
  const isStruck = block.isDone && kind === 'todo';

  function change(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const { value } = event.target;
    act((notebook) => write(notebook, id, value));
  }

  return (
    <li className='group/block -ms-7 flex items-start gap-1'>
      <span className={cn('flex w-6 shrink-0', LEAD_PLACE[kind])}>
        {!isLocked && <BlockMenu store={store} id={id} kind={kind} />}
      </span>
      {kind === 'todo' && (
        <span className='flex h-7 shrink-0 items-center pe-1.5'>
          <Checkbox
            checked={isStruck}
            disabled={isLocked}
            aria-label={`Mark as done: ${text}`}
            onCheckedChange={() => act((notebook) => toggleDone(notebook, id))}
          />
        </span>
      )}
      {kind === 'bullet' && (
        <span
          aria-hidden='true'
          className='flex h-7 w-5 shrink-0 items-center justify-center'
        >
          <span className='bg-foreground/60 size-1.5 rounded-full' />
        </span>
      )}
      <div className='grid min-w-0 flex-1'>
        <span aria-hidden='true' className={cn(FIELD, 'invisible', TYPE[kind])}>
          {`${text} `}
        </span>
        <textarea
          data-block-field={id}
          rows={1}
          readOnly={isLocked}
          aria-label={KIND_NAMES[kind]}
          placeholder={HINTS[kind]}
          className={cn(
            FIELD,
            'placeholder:text-muted-foreground h-full w-full resize-none overflow-hidden bg-transparent transition-colors duration-150 outline-none not-focus:placeholder:text-transparent',
            TYPE[kind],
            doneToneOf(isStruck)
          )}
          value={text}
          onChange={change}
          onKeyDown={(event) => pressKey(store, block, event)}
        />
      </div>
    </li>
  );
}

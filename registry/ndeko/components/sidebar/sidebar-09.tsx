'use client';

import { useRef, useState } from 'react';
import { toast } from 'sonner';

import {
  CheckIcon,
  EllipsisIcon,
  MessageCircleIcon,
  NoteEditIcon,
  PencilIcon,
  PinIcon,
  PinOffIcon,
  Trash2Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Input } from '@/registry/ndeko/ui/input';
import {
  SIDEBAR_ACTION,
  SIDEBAR_ACTION_ON_HOVER,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/registry/ndeko/ui/sidebar';

import { DemoFrame, PageBar } from './_parts/demo';

type Day = 'Today' | 'Yesterday' | 'Last week';

type Group = 'Pinned' | Day;

const GROUPS: Group[] = ['Pinned', 'Today', 'Yesterday', 'Last week'];

type Chat = {
  id: number;
  title: string;
  day: Day;
  isPinned: boolean;
};

const FIRST_CHATS: Chat[] = [
  {
    id: 1,
    title: 'Launch plan for the store',
    day: 'Last week',
    isPinned: true,
  },
  {
    id: 2,
    title: 'Reply to a late delivery',
    day: 'Today',
    isPinned: false,
  },
  {
    id: 3,
    title: 'Names for the autumn range',
    day: 'Today',
    isPinned: false,
  },
  {
    id: 4,
    title: 'Explain a balance sheet',
    day: 'Yesterday',
    isPinned: false,
  },
  {
    id: 5,
    title: 'Regex for order numbers',
    day: 'Yesterday',
    isPinned: false,
  },
  {
    id: 6,
    title: 'Packing list, trade fair',
    day: 'Last week',
    isPinned: false,
  },
];

function groupOf(chat: Chat): Group {
  if (chat.isPinned) {
    return 'Pinned';
  }
  return chat.day;
}

function withChange(chats: Chat[], id: number, change: Partial<Chat>) {
  return chats.map((chat) => {
    if (chat.id !== id) {
      return chat;
    }
    return { ...chat, ...change };
  });
}

function withChatAt(chats: Chat[], index: number, chat: Chat) {
  const before = chats.slice(0, index);
  const after = chats.slice(index);
  return [...before, chat, ...after];
}

function pinLabelOf(isPinned: boolean) {
  if (isPinned) {
    return 'Unpin';
  }
  return 'Pin';
}

const ENTERING =
  'transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none';

const NO_CHAT = 'text-muted-foreground px-4 py-8 text-center text-[13px]';

const WELCOME =
  'flex flex-1 flex-col items-center justify-center gap-2 px-6 pb-12 text-center';

type RenameFieldProps = {
  title: string;
  onSave: (title: string) => void;
  onCancel: () => void;
};

function RenameField({ title, onSave, onCancel }: RenameFieldProps) {
  const [draft, setDraft] = useState(title);

  function followKeys(event: React.KeyboardEvent) {
    if (event.key === 'Enter') {
      onSave(draft);
      return;
    }
    if (event.key === 'Escape') {
      event.stopPropagation();
      onCancel();
    }
  }

  return (
    <SidebarMenuItem>
      <div className='relative flex items-center'>
        <Input
          autoFocus
          className='h-8 pr-8 pl-2'
          aria-label='Chat title'
          value={draft}
          onValueChange={setDraft}
          onKeyDown={followKeys}
        />
        <button
          type='button'
          className={SIDEBAR_ACTION}
          aria-label='Save the title'
          onClick={() => onSave(draft)}
        >
          <CheckIcon />
        </button>
      </div>
    </SidebarMenuItem>
  );
}

type ChatRowProps = {
  chat: Chat;
  isActive: boolean;
  onOpen: () => void;
  onRename: () => void;
  onPin: () => void;
  onDelete: () => void;
};

function ChatRow({
  chat,
  isActive,
  onOpen,
  onRename,
  onPin,
  onDelete,
}: ChatRowProps) {
  const isRenaming = useRef(false);

  function startRename() {
    isRenaming.current = true;
    onRename();
  }

  // NOTE: without this the closing menu takes the focus back from the rename field.
  function returnsFocus() {
    return !isRenaming.current;
  }

  return (
    <SidebarMenuItem className={ENTERING}>
      <SidebarMenuButton
        isActive={isActive}
        className='pr-9 font-normal'
        onClick={onOpen}
      >
        <span className='min-w-0 flex-1 truncate'>{chat.title}</span>
      </SidebarMenuButton>
      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(SIDEBAR_ACTION, SIDEBAR_ACTION_ON_HOVER)}
          aria-label={`Actions for ${chat.title}`}
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align='end'
          className='w-36'
          finalFocus={returnsFocus}
        >
          <DropdownMenuItem onClick={startRename}>
            <PencilIcon />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onPin}>
            {chat.isPinned && <PinOffIcon />}
            {!chat.isPinned && <PinIcon />}
            {pinLabelOf(chat.isPinned)}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant='destructive' onClick={onDelete}>
            <Trash2Icon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  );
}

function welcomeOf(hasOpenChat: boolean) {
  if (hasOpenChat) {
    return 'The conversation would open here';
  }
  return 'Pick a chat or start a new one';
}

export default function Sidebar09() {
  const nextId = useRef(FIRST_CHATS.length + 1);
  const [chats, setChats] = useState(FIRST_CHATS);
  const [active, setActive] = useState<number | null>(2);
  const [editing, setEditing] = useState<number | null>(null);
  const openChat = chats.find((chat) => chat.id === active);
  const hasOpenChat = openChat !== undefined;
  const barTitle = openChat?.title ?? 'New chat';
  const groups = GROUPS.map((name) => ({
    name,
    chats: chats.filter((chat) => groupOf(chat) === name),
  }));
  const shownGroups = groups.filter((group) => group.chats.length > 0);

  function startChat() {
    const id = nextId.current;
    nextId.current += 1;
    const chat: Chat = {
      id,
      title: 'Untitled chat',
      day: 'Today',
      isPinned: false,
    };
    setChats([chat, ...chats]);
    setActive(id);
  }

  function saveTitle(id: number, title: string) {
    const trimmed = title.trim();
    if (trimmed) {
      setChats(withChange(chats, id, { title: trimmed }));
    }
    setEditing(null);
  }

  function flipPin(chat: Chat) {
    setChats(withChange(chats, chat.id, { isPinned: !chat.isPinned }));
  }

  function deleteChat(removed: Chat) {
    const index = chats.indexOf(removed);
    setChats(chats.filter((chat) => chat !== removed));
    if (active === removed.id) {
      setActive(null);
    }
    toast('Chat deleted', {
      action: {
        label: 'Undo',
        onClick: () =>
          setChats((current) => withChatAt(current, index, removed)),
      },
    });
  }

  function rowOf(chat: Chat) {
    if (editing === chat.id) {
      return (
        <RenameField
          key={chat.id}
          title={chat.title}
          onSave={(title) => saveTitle(chat.id, title)}
          onCancel={() => setEditing(null)}
        />
      );
    }
    return (
      <ChatRow
        key={chat.id}
        chat={chat}
        isActive={active === chat.id}
        onOpen={() => setActive(chat.id)}
        onRename={() => setEditing(chat.id)}
        onPin={() => flipPin(chat)}
        onDelete={() => deleteChat(chat)}
      />
    );
  }

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar label='Chats'>
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={startChat}>
                  <NoteEditIcon />
                  New chat
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            {chats.length === 0 && (
              <p className={NO_CHAT}>Your chats will be listed here</p>
            )}
            {shownGroups.map((group) => (
              <SidebarGroup key={group.name} className='py-1'>
                <SidebarGroupLabel>{group.name}</SidebarGroupLabel>
                <SidebarMenu>{group.chats.map(rowOf)}</SidebarMenu>
              </SidebarGroup>
            ))}
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <PageBar title={barTitle} />
          <div className={WELCOME}>
            <MessageCircleIcon className='text-muted-foreground size-5' />
            <p className='text-[13px] font-medium'>{welcomeOf(hasOpenChat)}</p>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DemoFrame>
  );
}

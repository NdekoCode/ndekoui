'use client';

import { useState } from 'react';

import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  BriefcaseIcon,
  HomeIcon,
  InboxIcon,
  MailOpenIcon,
  SendIcon,
  StarIcon,
  StoreIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/registry/ndeko/ui/sidebar';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/registry/ndeko/ui/tooltip';

import { DemoFrame, PageBar } from './_parts/demo';

type Folder = 'Inbox' | 'Starred' | 'Sent' | 'Archive';

type FolderOption = {
  name: Folder;
  icon: Icon;
};

const FOLDERS: FolderOption[] = [
  { name: 'Inbox', icon: InboxIcon },
  { name: 'Starred', icon: StarIcon },
  { name: 'Sent', icon: SendIcon },
  { name: 'Archive', icon: ArchiveIcon },
];

type Account = {
  id: string;
  label: string;
  address: string;
  icon: Icon;
};

const ACCOUNTS: Account[] = [
  {
    id: 'work',
    label: 'Work',
    address: 'naomi@halden.example',
    icon: BriefcaseIcon,
  },
  {
    id: 'shop',
    label: 'Shop',
    address: 'orders@harbor.example',
    icon: StoreIcon,
  },
  {
    id: 'home',
    label: 'Personal',
    address: 'naomi@post.example',
    icon: HomeIcon,
  },
];

type Mail = {
  id: number;
  account: string;
  folder: Folder;
  isUnread: boolean;
  isStarred: boolean;
  sender: string;
  subject: string;
  time: string;
};

const NEW_MAIL = {
  folder: 'Inbox',
  isUnread: true,
  isStarred: false,
} as const;

const FIRST_MAILS: Mail[] = [
  {
    ...NEW_MAIL,
    id: 1,
    account: 'work',
    sender: 'Ilan Brook',
    subject: 'Stock count for the week',
    time: '9:41',
  },
  {
    ...NEW_MAIL,
    id: 2,
    account: 'work',
    sender: 'Rosa Lind',
    subject: 'Photos from the studio',
    time: '8:15',
  },
  {
    ...NEW_MAIL,
    id: 3,
    account: 'work',
    isUnread: false,
    isStarred: true,
    sender: 'Kestrel Studio',
    subject: 'Your proposal, second version',
    time: 'Mon',
  },
  {
    ...NEW_MAIL,
    id: 4,
    account: 'shop',
    sender: 'Pine and Oak',
    subject: 'Where is order 2204',
    time: '9:02',
  },
  {
    ...NEW_MAIL,
    id: 5,
    account: 'shop',
    sender: 'Harbor Freight Co',
    subject: 'Change of address',
    time: 'Sun',
  },
  {
    ...NEW_MAIL,
    id: 6,
    account: 'home',
    sender: 'Mika Sorel',
    subject: 'Dinner on Friday',
    time: 'Sat',
  },
  {
    ...NEW_MAIL,
    id: 7,
    account: 'work',
    folder: 'Sent',
    isUnread: false,
    sender: 'You',
    subject: 'Re: Supplier call',
    time: 'Fri',
  },
];

function isInFolder(mail: Mail, folder: Folder) {
  if (folder === 'Starred') {
    return mail.isStarred;
  }
  return mail.folder === folder;
}

function shownMails(mails: Mail[], account: string, folder: Folder) {
  const ownMails = mails.filter((mail) => mail.account === account);
  return ownMails.filter((mail) => isInFolder(mail, folder));
}

function unreadIn(mails: Mail[], account: string) {
  const inbox = shownMails(mails, account, 'Inbox');
  return inbox.filter((mail) => mail.isUnread).length;
}

function unreadText(count: number) {
  if (count === 1) {
    return '1 unread message';
  }
  return `${count} unread messages`;
}

function accountOf(id: string) {
  const found = ACCOUNTS.find((account) => account.id === id);
  return found ?? ACCOUNTS[0];
}

function movedFolderOf(folder: Folder): Folder {
  if (folder === 'Archive') {
    return 'Inbox';
  }
  return 'Archive';
}

function moveLabelOf(folder: Folder) {
  if (folder === 'Archive') {
    return 'Move back to the inbox';
  }
  return 'Archive';
}

const RAIL =
  'bg-foreground/[0.05] relative z-10 flex w-12 shrink-0 flex-col items-center gap-1.5 py-2.5';

const RAIL_BUTTON =
  'text-muted-foreground hover:bg-foreground/[0.06] focus-visible:ring-ring/25 relative flex size-8 items-center justify-center rounded-md outline-none transition-colors duration-150 focus-visible:ring-[3px] aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)] [&_svg]:size-4';

const RAIL_DOT = 'bg-primary absolute top-1 right-1 size-1.5 rounded-full';

const MAIL_ROW =
  'group/mail hover:bg-foreground/[0.03] flex items-center gap-1 rounded-lg pr-1.5 transition-[background-color,opacity] duration-150 starting:opacity-0 motion-reduce:transition-none';

const MAIL_FACE =
  'focus-visible:ring-ring/25 flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2.5 py-2 text-left outline-none focus-visible:ring-[3px]';

const UNREAD_DOT =
  'bg-primary size-1.5 shrink-0 rounded-full transition-opacity duration-150';

const NO_MAIL =
  'text-muted-foreground flex flex-1 flex-col items-center justify-center gap-2 pb-12 text-[13px]';

function dotClassOf(isUnread: boolean) {
  if (isUnread) {
    return 'opacity-100';
  }
  return 'opacity-0';
}

function subjectClassOf(isUnread: boolean) {
  if (isUnread) {
    return 'truncate text-[13px] font-medium';
  }
  return 'text-muted-foreground truncate text-[13px]';
}

function starClassOf(isStarred: boolean) {
  if (isStarred) {
    return 'text-warning-foreground fill-current';
  }
  return 'text-muted-foreground';
}

type AccountRailProps = {
  mails: Mail[];
  account: string;
  onChoose: (id: string) => void;
};

function AccountRail({ mails, account, onChoose }: AccountRailProps) {
  return (
    <nav aria-label='Mail accounts' className={RAIL}>
      {ACCOUNTS.map((option) => (
        <Tooltip key={option.id}>
          <TooltipTrigger
            render={<button type='button' />}
            className={RAIL_BUTTON}
            aria-label={option.label}
            aria-pressed={account === option.id}
            onClick={() => onChoose(option.id)}
          >
            <option.icon />
            {unreadIn(mails, option.id) > 0 && <span className={RAIL_DOT} />}
          </TooltipTrigger>
          <TooltipContent side='right'>{option.label}</TooltipContent>
        </Tooltip>
      ))}
    </nav>
  );
}

type MailRowProps = {
  mail: Mail;
  onChange: (id: number, change: Partial<Mail>) => void;
};

function MailRow({ mail, onChange }: MailRowProps) {
  const isArchived = mail.folder === 'Archive';

  return (
    <li className={MAIL_ROW}>
      <button
        type='button'
        className={MAIL_FACE}
        onClick={() => onChange(mail.id, { isUnread: false })}
      >
        <span className={cn(UNREAD_DOT, dotClassOf(mail.isUnread))} />
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='text-muted-foreground truncate text-xs'>
            {mail.sender}
          </span>
          <span className={subjectClassOf(mail.isUnread)}>{mail.subject}</span>
        </span>
        <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
          {mail.time}
        </span>
      </button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={`Star ${mail.subject}`}
        aria-pressed={mail.isStarred}
        onClick={() => onChange(mail.id, { isStarred: !mail.isStarred })}
      >
        <StarIcon className={starClassOf(mail.isStarred)} />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        className='text-muted-foreground'
        aria-label={moveLabelOf(mail.folder)}
        onClick={() =>
          onChange(mail.id, { folder: movedFolderOf(mail.folder) })
        }
      >
        {isArchived && <ArchiveRestoreIcon />}
        {!isArchived && <ArchiveIcon />}
      </Button>
    </li>
  );
}

export default function Sidebar05() {
  const [mails, setMails] = useState(FIRST_MAILS);
  const [account, setAccount] = useState(ACCOUNTS[0].id);
  const [folder, setFolder] = useState<Folder>('Inbox');
  const openAccount = accountOf(account);
  const shown = shownMails(mails, account, folder);
  const isEmpty = shown.length === 0;
  const unread = unreadIn(mails, account);
  const hasUnread = unread > 0;

  function changeMail(id: number, change: Partial<Mail>) {
    const next = mails.map((mail) => {
      if (mail.id !== id) {
        return mail;
      }
      return { ...mail, ...change };
    });
    setMails(next);
  }

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <AccountRail mails={mails} account={account} onChoose={setAccount} />
        <Sidebar label='Mail folders' width='12.5rem'>
          <SidebarHeader>
            <div className='flex flex-col px-2 pt-1'>
              <p className='truncate text-sm font-semibold'>
                {openAccount.label}
              </p>
              <p className='text-muted-foreground truncate text-xs'>
                {openAccount.address}
              </p>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {FOLDERS.map((option) => (
                  <SidebarMenuItem key={option.name}>
                    <SidebarMenuButton
                      isActive={folder === option.name}
                      onClick={() => setFolder(option.name)}
                    >
                      <option.icon />
                      <span className='min-w-0 flex-1 truncate'>
                        {option.name}
                      </span>
                    </SidebarMenuButton>
                    {option.name === 'Inbox' && hasUnread && (
                      <SidebarMenuBadge>{unread}</SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <PageBar title={folder} />
          {isEmpty && (
            <div className={NO_MAIL}>
              <MailOpenIcon className='size-5' />
              Nothing in {folder}
            </div>
          )}
          {!isEmpty && (
            <ul className='flex flex-1 flex-col gap-px overflow-y-auto px-2 pb-3'>
              {shown.map((mail) => (
                <MailRow key={mail.id} mail={mail} onChange={changeMail} />
              ))}
            </ul>
          )}
        </SidebarInset>
      </SidebarProvider>
      <LiveRegion message={unreadText(unread)} />
    </DemoFrame>
  );
}

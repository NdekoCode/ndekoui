'use client';

import { useEffect, useRef, useState } from 'react';

import { useIsNarrow } from '@/registry/ndeko/hooks/use-is-narrow';
import {
  ArchiveIcon,
  InboxIcon,
  MailOpenIcon,
  PanelLeftIcon,
  SendIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import {
  ResizableGroup,
  ResizableHandle,
  ResizablePanel,
  usePanels,
} from '@/registry/ndeko/ui/resizable';

const FRAME =
  'bg-card hairline-ring ring-border flex h-[26rem] w-full min-w-0 max-w-4xl flex-col overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const ENTRY =
  'focus-visible:bg-foreground/[0.06] flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-[13px] transition-colors duration-150 outline-none';

const LETTER =
  'focus-visible:bg-foreground/[0.06] flex w-full cursor-pointer flex-col gap-0.5 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 outline-none';

const ON = 'bg-foreground/[0.07]';

const OFF = 'hover:bg-foreground/[0.03]';

const PANELS = [
  { size: 20, min: 14, max: 30, collapsesTo: 0 },
  { size: 34, min: 24, max: 50 },
  { size: 46, min: 30 },
];

const FOLDER_PANEL = 0;

const ROOM_FOR_FOLDERS_REM = 32;

const FOLDERS = [
  { value: 'inbox', name: 'Inbox', Icon: InboxIcon },
  { value: 'sent', name: 'Sent', Icon: SendIcon },
  { value: 'archive', name: 'Archive', Icon: ArchiveIcon },
] as const;

type Folder = (typeof FOLDERS)[number]['value'];

type Letter = {
  id: number;
  folder: Folder;
  from: string;
  subject: string;
  body: string;
  time: string;
};

const LETTERS: readonly Letter[] = [
  {
    id: 1,
    folder: 'inbox',
    from: 'Amara Lindqvist',
    subject: 'Greenhouse glass, second delivery',
    body: 'The second crate arrived with all forty panes intact. I stacked them behind the shed, away from the path. We can start on the north wall as soon as the frame is painted.',
    time: '09:42',
  },
  {
    id: 2,
    folder: 'inbox',
    from: 'Teo Marchetti',
    subject: 'Seeds for the spring beds',
    body: 'I put aside chard, borage and two kinds of beans. Tell me if you still want the climbing roses, the nursery keeps them until Friday.',
    time: '08:15',
  },
  {
    id: 3,
    folder: 'inbox',
    from: 'Noor Haddad',
    subject: 'Water meter reading',
    body: 'The meter shows 418. Please send it to the town before the end of the month so that the estimate is corrected.',
    time: 'Tue',
  },
  {
    id: 4,
    folder: 'sent',
    from: 'You',
    subject: 'Paint for the frame',
    body: 'Dark green, matt, two litres. The old tin number is on the back of the invoice.',
    time: 'Mon',
  },
  {
    id: 5,
    folder: 'archive',
    from: 'Amara Lindqvist',
    subject: 'Greenhouse glass, first delivery',
    body: 'Two panes were cracked. The supplier replaces them with the second crate, free of charge.',
    time: '2 May',
  },
];

function toneOf(isOn: boolean) {
  if (isOn) {
    return ON;
  }
  return OFF;
}

function toggleLabelOf(isCollapsed: boolean) {
  if (isCollapsed) {
    return 'Show the folders';
  }
  return 'Hide the folders';
}

function moveLabelOf(folder: Folder) {
  if (folder === 'archive') {
    return 'Move to the inbox';
  }
  return 'Archive';
}

function nextFolderOf(folder: Folder): Folder {
  if (folder === 'archive') {
    return 'inbox';
  }
  return 'archive';
}

function movedOf(letters: readonly Letter[], id: number) {
  return letters.map((letter) => {
    if (letter.id !== id) {
      return letter;
    }
    return { ...letter, folder: nextFolderOf(letter.folder) };
  });
}

type OpenLetterProps = { letter: Letter; onMove: () => void };

function OpenLetter({ letter, onMove }: OpenLetterProps) {
  return (
    <article className='flex flex-col gap-4 p-4'>
      <header className='flex flex-col items-start gap-2.5 sm:flex-row sm:items-center'>
        <Avatar seed={letter.from} className='size-8 shrink-0' />
        <div className='w-full min-w-0 flex-1'>
          <h3 className='text-sm font-medium text-balance'>{letter.subject}</h3>
          <p className='text-muted-foreground truncate text-xs'>
            {letter.from}
          </p>
        </div>
      </header>
      <p className='text-[13px] leading-relaxed text-pretty'>{letter.body}</p>
      <Button variant='outline' className='w-fit' onClick={onMove}>
        {moveLabelOf(letter.folder)}
      </Button>
    </article>
  );
}

export default function Resizable01() {
  const frameRef = useRef<HTMLDivElement>(null);
  const isNarrow = useIsNarrow(frameRef, ROOM_FOR_FOLDERS_REM);
  const layout = usePanels(PANELS);
  const { fold } = layout;
  const [letters, setLetters] = useState(LETTERS);
  const [folder, setFolder] = useState<Folder>('inbox');
  const [openId, setOpenId] = useState(1);
  const listed = letters.filter((letter) => letter.folder === folder);
  const opened = listed.find((letter) => letter.id === openId);

  useEffect(() => {
    if (isNarrow) {
      fold(FOLDER_PANEL);
    }
  }, [isNarrow, fold]);

  function countIn(value: Folder) {
    return letters.filter((letter) => letter.folder === value).length;
  }

  return (
    <div ref={frameRef} className={FRAME}>
      <div className='bg-foreground/[0.02] flex h-11 shrink-0 items-center gap-2 px-2'>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label={toggleLabelOf(layout.isCollapsed(FOLDER_PANEL))}
          onClick={() => layout.toggle(FOLDER_PANEL)}
        >
          <PanelLeftIcon />
        </Button>
        <p className='truncate text-[13px] font-medium'>
          Garden association mail
        </p>
      </div>
      <ResizableGroup layout={layout} className='flex-1'>
        <ResizablePanel index={0}>
          <nav
            aria-label='Folders'
            className='flex min-w-28 flex-col gap-0.5 p-2'
          >
            {FOLDERS.map(({ value, name, Icon }) => {
              const isOn = value === folder;
              return (
                <button
                  key={value}
                  type='button'
                  aria-current={isOn || undefined}
                  className={cn(ENTRY, toneOf(isOn))}
                  onClick={() => setFolder(value)}
                >
                  <Icon className='text-muted-foreground size-4 shrink-0' />
                  <span className='min-w-0 flex-1 truncate text-left'>
                    {name}
                  </span>
                  <span className='text-muted-foreground text-xs tabular-nums'>
                    {countIn(value)}
                  </span>
                </button>
              );
            })}
          </nav>
        </ResizablePanel>
        <ResizableHandle index={0} label='Width of the folders' />
        <ResizablePanel index={1} className='overflow-y-auto'>
          {listed.length === 0 && (
            <p className='text-muted-foreground p-4 text-center text-xs'>
              No letter in this folder.
            </p>
          )}
          <ul className='flex flex-col gap-0.5 p-2'>
            {listed.map((letter) => {
              const isOpen = letter.id === openId;
              return (
                <li key={letter.id}>
                  <button
                    type='button'
                    aria-pressed={isOpen}
                    className={cn(LETTER, toneOf(isOpen))}
                    onClick={() => setOpenId(letter.id)}
                  >
                    <span className='flex items-baseline gap-2'>
                      <span className='min-w-0 flex-1 truncate text-[13px] font-medium'>
                        {letter.from}
                      </span>
                      <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
                        {letter.time}
                      </span>
                    </span>
                    <span className='text-muted-foreground truncate text-xs'>
                      {letter.subject}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </ResizablePanel>
        <ResizableHandle index={1} label='Width of the list' withGrip />
        <ResizablePanel index={2} className='overflow-y-auto'>
          {opened ? (
            <OpenLetter
              letter={opened}
              onMove={() => setLetters(movedOf(letters, opened.id))}
            />
          ) : (
            <EmptyState
              title='No letter open'
              description='Pick one in the list to read it here.'
              icon={<MailOpenIcon />}
            />
          )}
        </ResizablePanel>
      </ResizableGroup>
    </div>
  );
}

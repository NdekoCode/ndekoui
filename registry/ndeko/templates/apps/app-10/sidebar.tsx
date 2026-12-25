'use client';

import {
  FileTextIcon,
  FolderIcon,
  FolderOpenIcon,
  PlusIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';

import { APP_NAME, PROJECTS } from './data';
import {
  chatsOf,
  openChat,
  openProject,
  projectFilesOf,
  startChat,
  toggleFile,
  type StudioProps,
} from './model';

const PROJECT_ROW =
  'focus-visible:ring-ring/25 flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-start text-[13px] font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-4 [&_svg]:shrink-0';

const CHAT_ROW =
  'focus-visible:ring-ring/25 flex h-8 w-full cursor-pointer items-center rounded-md ps-8 pe-2 text-start text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const GROUP_TITLE = 'text-muted-foreground px-2 pb-1 text-xs';

const SHUT_LOOK =
  'text-muted-foreground hover:bg-foreground/5 hover:text-foreground';

function projectLookOf(isOpen: boolean) {
  if (isOpen) {
    return 'text-foreground';
  }
  return SHUT_LOOK;
}

function chatLookOf(isOpen: boolean) {
  if (isOpen) {
    return 'bg-foreground/[0.07] text-foreground';
  }
  return SHUT_LOOK;
}

function currentOf(isOpen: boolean) {
  if (isOpen) {
    return 'page';
  }
  return undefined;
}

function ProjectChats({ studio, setStudio }: StudioProps) {
  return (
    <ul aria-label='Chats' className='flex flex-col gap-px pb-2'>
      {chatsOf(studio).map((chat) => {
        const isOpen = chat.id === studio.chat;
        return (
          <li key={chat.id}>
            <button
              type='button'
              aria-current={currentOf(isOpen)}
              onClick={() => setStudio((current) => openChat(current, chat.id))}
              className={cn(CHAT_ROW, chatLookOf(isOpen))}
            >
              <span className='truncate'>{chat.title}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function ProjectFiles({ studio, setStudio }: StudioProps) {
  return (
    <section aria-label='Project files'>
      <h2 className={GROUP_TITLE}>Files, tick to attach</h2>
      <ul className='flex flex-col gap-px'>
        {projectFilesOf(studio).map((file) => (
          <li
            key={file.id}
            className='flex items-center gap-2 rounded-md px-2 py-1.5'
          >
            <Checkbox
              checked={studio.attached.includes(file.id)}
              onCheckedChange={() =>
                setStudio((current) => toggleFile(current, file.id))
              }
              aria-label={`Attach ${file.name}`}
            />
            <FileTextIcon className='text-muted-foreground size-4 shrink-0' />
            <span className='flex min-w-0 flex-col leading-tight'>
              <span className='truncate text-[13px]'>{file.name}</span>
              <span className='text-muted-foreground truncate text-xs'>
                {file.note}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Sidebar({ studio, setStudio }: StudioProps) {
  return (
    <div className='flex h-full min-h-0 flex-col gap-4 p-3'>
      <div className='flex h-8 items-center gap-2 px-1.5'>
        <CompanyMark seed={APP_NAME} className='size-6 rounded-md' />
        <span className='text-[13px] font-semibold'>{APP_NAME}</span>
      </div>
      <Button
        variant='outline'
        className='w-full'
        onClick={() => setStudio(startChat)}
      >
        <PlusIcon />
        New chat
      </Button>
      <div className='flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto'>
        <nav aria-label='Projects'>
          <h2 className={GROUP_TITLE}>Projects</h2>
          {PROJECTS.map((project, index) => {
            const isOpen = index === studio.project;
            return (
              <div key={project.name}>
                <button
                  type='button'
                  aria-expanded={isOpen}
                  onClick={() =>
                    setStudio((current) => openProject(current, index))
                  }
                  className={cn(PROJECT_ROW, projectLookOf(isOpen))}
                >
                  {isOpen && <FolderOpenIcon />}
                  {!isOpen && <FolderIcon />}
                  <span className='truncate'>{project.name}</span>
                </button>
                {isOpen && (
                  <ProjectChats studio={studio} setStudio={setStudio} />
                )}
              </div>
            );
          })}
        </nav>
        <ProjectFiles studio={studio} setStudio={setStudio} />
      </div>
    </div>
  );
}

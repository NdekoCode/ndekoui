'use client';

import { useState } from 'react';

import { PlusIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/registry/ndeko/ui/sidebar';

import {
  BrandRow,
  DemoFrame,
  PageBar,
  PageButton,
  PageView,
} from './_parts/demo';
import { pageOf, pagesOf } from './_parts/pages';

const WORK = ['inbox', 'tasks', 'calendar'];

const RECORDS = ['customers', 'invoices', 'reports'];

const FIRST_PROJECTS = ['Autumn catalogue', 'Store opening'];

const MAX_PROJECTS = 6;

const UNREAD = 4;

const PROJECT_PREFIX = 'project:';

const EMPTY =
  'flex flex-1 flex-col items-center justify-center gap-3 px-6 pb-12 text-center';

function projectIdOf(name: string) {
  return `${PROJECT_PREFIX}${name}`;
}

function projectOf(active: string) {
  if (!active.startsWith(PROJECT_PREFIX)) {
    return null;
  }
  return active.slice(PROJECT_PREFIX.length);
}

function nextProjectName(projects: string[]) {
  let number = 1;
  while (projects.includes(`New project ${number}`)) {
    number += 1;
  }
  return `New project ${number}`;
}

function countFor(id: string, unread: number) {
  if (id === 'inbox') {
    return unread;
  }
  return 0;
}

type PageGroupProps = {
  label: string;
  ids: string[];
  active: string;
  onOpen: (id: string) => void;
  unread?: number;
};

function PageGroup({ label, ids, active, onOpen, unread = 0 }: PageGroupProps) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarMenu>
        {pagesOf(ids).map((page) => (
          <PageButton
            key={page.id}
            page={page}
            active={active}
            onOpen={onOpen}
            count={countFor(page.id, unread)}
          />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

type ProjectPaneProps = {
  name: string;
  onRemove: (name: string) => void;
};

function ProjectPane({ name, onRemove }: ProjectPaneProps) {
  return (
    <>
      <PageBar title={name} />
      <div className={EMPTY}>
        <CompanyMark seed={name} size='lg' />
        <div className='flex flex-col gap-1'>
          <p className='text-sm font-medium'>Nothing in {name} yet</p>
          <p className='text-muted-foreground text-[13px]'>
            Tasks and files you add will show up here.
          </p>
        </div>
        <Button variant='outline' onClick={() => onRemove(name)}>
          Remove project
        </Button>
      </div>
    </>
  );
}

export default function Sidebar01() {
  const [active, setActive] = useState('tasks');
  const [projects, setProjects] = useState(FIRST_PROJECTS);
  const [message, setMessage] = useState('');
  const [unread, setUnread] = useState(UNREAD);
  const openProject = projectOf(active);

  function openPage(id: string) {
    setActive(id);
    if (id === 'inbox') {
      setUnread(0);
    }
  }

  function addProject() {
    if (projects.length >= MAX_PROJECTS) {
      setMessage('Six projects is the limit of this list');
      return;
    }
    const name = nextProjectName(projects);
    setProjects([...projects, name]);
    setActive(projectIdOf(name));
    setMessage(`${name} added`);
  }

  function removeProject(name: string) {
    setProjects(projects.filter((project) => project !== name));
    setActive('tasks');
    setMessage(`${name} removed`);
  }

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar label='Halden navigation'>
          <SidebarHeader>
            <BrandRow name='Halden' />
          </SidebarHeader>
          <SidebarContent>
            <PageGroup
              label='Work'
              ids={WORK}
              active={active}
              onOpen={openPage}
              unread={unread}
            />
            <PageGroup
              label='Records'
              ids={RECORDS}
              active={active}
              onOpen={openPage}
            />
            <SidebarGroup>
              <SidebarGroupLabel>Projects</SidebarGroupLabel>
              <SidebarGroupAction label='Add a project' onClick={addProject}>
                <PlusIcon />
              </SidebarGroupAction>
              <SidebarMenu>
                {projects.map((name) => (
                  <SidebarMenuItem key={name}>
                    <SidebarMenuButton
                      isActive={active === projectIdOf(name)}
                      tooltip={name}
                      onClick={() => setActive(projectIdOf(name))}
                    >
                      <CompanyMark
                        seed={name}
                        className='size-4 rounded-[4px]'
                      />
                      <span className='min-w-0 flex-1 truncate'>{name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          {openProject && (
            <ProjectPane name={openProject} onRemove={removeProject} />
          )}
          {!openProject && <PageView page={pageOf(active)} />}
        </SidebarInset>
      </SidebarProvider>
      <LiveRegion message={message} />
    </DemoFrame>
  );
}

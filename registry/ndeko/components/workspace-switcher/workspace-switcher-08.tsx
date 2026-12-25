'use client';

import { useState } from 'react';

import { ChevronsUpDownIcon, GitBranchIcon } from '@/registry/ndeko/lib/icons';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

type Project = {
  name: string;
  branches: string[];
};

type Team = {
  name: string;
  projects: Project[];
};

const TEAMS: Team[] = [
  {
    name: 'Halden',
    projects: [
      { name: 'Online store', branches: ['main', 'price-tags', 'summer-sale'] },
      { name: 'Warehouse app', branches: ['main', 'label-printer'] },
    ],
  },
  {
    name: 'Harbor Freight Co',
    projects: [
      { name: 'Parcel tracking', branches: ['main', 'map-view'] },
      { name: 'Driver app', branches: ['main'] },
    ],
  },
];

const BAR =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-lg flex-wrap items-center gap-x-0.5 gap-y-1 rounded-xl p-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const CRUMB =
  'hover:bg-foreground/5 data-popup-open:bg-foreground/5 focus-visible:ring-ring/25 flex h-8 min-w-0 max-w-44 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const SLASH = 'text-muted-foreground/60 text-sm select-none';

function namedIn<Item extends { name: string }>(items: Item[], name: string) {
  const found = items.find((item) => item.name === name);
  return found ?? items[0];
}

function namesOf(items: { name: string }[]) {
  return items.map((item) => item.name);
}

type CrumbProps = {
  label: string;
  value: string;
  options: string[];
  onChoose: (name: string) => void;
  children?: React.ReactNode;
};

function Crumb({ label, value, options, onChoose, children }: CrumbProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={CRUMB} aria-label={`${label}, ${value}`}>
        {children}
        <span className='truncate'>{value}</span>
        <ChevronsUpDownIcon className='text-muted-foreground size-3 shrink-0' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-56'>
        <DropdownMenuLabel>{label}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next: string) => onChoose(next)}
        >
          {options.map((option) => (
            <DropdownMenuRadioItem key={option} value={option} closeOnClick>
              {option}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function WorkspaceSwitcher08() {
  const [teamName, setTeamName] = useState('Halden');
  const [projectName, setProjectName] = useState('Online store');
  const [branch, setBranch] = useState('price-tags');
  const team = namedIn(TEAMS, teamName);
  const project = namedIn(team.projects, projectName);

  function openProject(next: Project) {
    setProjectName(next.name);
    setBranch(next.branches[0]);
  }

  function openTeam(name: string) {
    const next = namedIn(TEAMS, name);
    setTeamName(name);
    openProject(next.projects[0]);
  }

  return (
    <nav aria-label='Where you are' className={BAR}>
      <Crumb
        label='Organisation'
        value={team.name}
        options={namesOf(TEAMS)}
        onChoose={openTeam}
      >
        <CompanyMark
          seed={team.name}
          size='sm'
          className='size-4.5 rounded-[5px]'
        />
      </Crumb>
      <span aria-hidden='true' className={SLASH}>
        /
      </span>
      <Crumb
        label='Project'
        value={project.name}
        options={namesOf(team.projects)}
        onChoose={(name) => openProject(namedIn(team.projects, name))}
      />
      <span aria-hidden='true' className={SLASH}>
        /
      </span>
      <Crumb
        label='Branch'
        value={branch}
        options={project.branches}
        onChoose={setBranch}
      >
        <GitBranchIcon className='text-muted-foreground size-3.5 shrink-0' />
      </Crumb>
      <LiveRegion message={`${team.name}, ${project.name}, branch ${branch}`} />
    </nav>
  );
}

'use client';

import { useState } from 'react';

import {
  CheckIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

import {
  SWITCH_CHEVRON,
  SWITCH_TRIGGER,
  WorkspaceFace,
  countText,
} from './_parts/workspace';

type Organisation = {
  name: string;
  projects: string[];
};

const ORGANISATIONS: Organisation[] = [
  {
    name: 'Halden',
    projects: ['Online store', 'Warehouse app', 'Brand site', 'Price engine'],
  },
  { name: 'Harbor Freight Co', projects: ['Parcel tracking', 'Driver app'] },
  { name: 'Kestrel Studio', projects: ['Portfolio'] },
  { name: 'Side projects', projects: [] },
];

const PANES = 'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)]';

const PANE = 'flex max-h-72 min-h-52 flex-col gap-px overflow-y-auto p-1.5';

const HEADING = 'text-muted-foreground px-2 py-1.5 text-xs font-medium';

const ROW =
  'hover:bg-foreground/5 focus-visible:ring-ring/25 aria-pressed:bg-foreground/[0.07] flex h-8 w-full shrink-0 items-center gap-2 rounded-md px-2 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0';

const NO_PROJECT =
  'text-muted-foreground flex flex-1 items-center justify-center px-3 text-center text-xs text-balance';

export default function WorkspaceSwitcher03() {
  const [isOpen, setIsOpen] = useState(false);
  const [shown, setShown] = useState(ORGANISATIONS[0]);
  const [owner, setOwner] = useState(ORGANISATIONS[0]);
  const [project, setProject] = useState('Warehouse app');
  const projectCount = shown.projects.length;

  function followOpen(next: boolean) {
    setIsOpen(next);
    if (next) {
      setShown(owner);
    }
  }

  function choose(name: string) {
    setProject(name);
    setOwner(shown);
    setIsOpen(false);
  }

  return (
    <div className='w-full max-w-72'>
      <Popover open={isOpen} onOpenChange={(next) => followOpen(next)}>
        <PopoverTrigger className={SWITCH_TRIGGER}>
          <WorkspaceFace name={project} hint={owner.name} />
          <ChevronsUpDownIcon className={SWITCH_CHEVRON} />
        </PopoverTrigger>
        <PopoverContent
          align='start'
          className='w-[min(26rem,calc(100vw-2rem))] p-0'
        >
          <div className={PANES}>
            <div role='group' aria-label='Organisations' className={PANE}>
              <p className={HEADING}>Organisations</p>
              {ORGANISATIONS.map((option) => (
                <button
                  key={option.name}
                  type='button'
                  aria-pressed={shown === option}
                  className={ROW}
                  onClick={() => setShown(option)}
                >
                  <CompanyMark
                    seed={option.name}
                    className='size-4 rounded-[4px]'
                  />
                  <span className='min-w-0 flex-1 truncate'>{option.name}</span>
                  <ChevronRightIcon />
                </button>
              ))}
            </div>
            <div
              role='group'
              aria-label={`Projects of ${shown.name}`}
              className={cn(PANE, 'bg-foreground/[0.03]')}
            >
              <p className={HEADING}>
                {countText(projectCount, 'project', 'projects')}
              </p>
              {shown.projects.map((option) => (
                <button
                  key={`${shown.name}-${option}`}
                  type='button'
                  aria-pressed={project === option}
                  className={ROW}
                  onClick={() => choose(option)}
                >
                  <span className='min-w-0 flex-1 truncate'>{option}</span>
                  {project === option && <CheckIcon />}
                </button>
              ))}
              {projectCount === 0 && (
                <p className={NO_PROJECT}>
                  This organisation has no project yet
                </p>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
      <LiveRegion message={`${project} in ${owner.name} is open`} />
    </div>
  );
}

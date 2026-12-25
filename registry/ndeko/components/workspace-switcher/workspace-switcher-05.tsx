'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  CheckIcon,
  ChevronsUpDownIcon,
  PlusIcon,
} from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { ErrorPresence, SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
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

const FIRST_WORKSPACES = ['Halden', 'Harbor Freight Co', 'Side projects'];

const WORK_MS = 900;

const MAX_LETTERS = 30;

const ROW =
  'hover:bg-foreground/5 focus-visible:ring-ring/25 flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-4 [&_svg]:shrink-0';

const FORM =
  'flex flex-col gap-3 p-2 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-x-2 starting:opacity-0 motion-reduce:transition-none';

function problemOf(name: string, workspaces: string[]) {
  if (name === '') {
    return 'Give the workspace a name';
  }
  if (name.length > MAX_LETTERS) {
    return 'Use 30 letters or fewer';
  }
  const wanted = name.toLowerCase();
  const isTaken = workspaces.some((taken) => taken.toLowerCase() === wanted);
  if (isTaken) {
    return 'You already have a workspace with this name';
  }
  return null;
}

type CreateFormProps = {
  workspaces: string[];
  onCreate: (name: string) => void;
  onCancel: () => void;
};

function CreateForm({ workspaces, onCreate, onCancel }: CreateFormProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const { schedule } = useTimeouts();

  function changeName(next: string) {
    setName(next);
    setError(null);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (isWorking) {
      return;
    }
    const wanted = name.trim();
    const problem = problemOf(wanted, workspaces);
    setError(problem);
    if (problem) {
      return;
    }
    setIsWorking(true);
    schedule(() => onCreate(wanted), WORK_MS);
  }

  return (
    <form noValidate onSubmit={submit} className={FORM}>
      <Field invalid={error !== null} className='gap-0'>
        <FieldLabel className='mb-1.5'>Name of the workspace</FieldLabel>
        <Input
          autoFocus
          placeholder='Autumn fair'
          autoComplete='off'
          disabled={isWorking}
          value={name}
          onValueChange={changeName}
        />
        <ErrorPresence error={error} />
      </Field>
      <div className='grid grid-cols-2 gap-2'>
        <Button
          variant='outline'
          size='lg'
          disabled={isWorking}
          onClick={onCancel}
        >
          Back
        </Button>
        <SubmitButton
          label='Create'
          workingLabel='Creating'
          isWorking={isWorking}
        />
      </div>
    </form>
  );
}

type WorkspaceListProps = {
  workspaces: string[];
  chosen: string;
  onChoose: (name: string) => void;
  onNew: () => void;
};

function WorkspaceList({
  workspaces,
  chosen,
  onChoose,
  onNew,
}: WorkspaceListProps) {
  return (
    <div className='flex flex-col gap-px'>
      {workspaces.map((name) => (
        <button
          key={name}
          type='button'
          className={ROW}
          aria-pressed={chosen === name}
          onClick={() => onChoose(name)}
        >
          <CompanyMark seed={name} className='size-5 rounded-sm' />
          <span className='min-w-0 flex-1 truncate'>{name}</span>
          {chosen === name && <CheckIcon />}
        </button>
      ))}
      <button type='button' className={ROW} onClick={onNew}>
        <PlusIcon className='text-muted-foreground mx-0.5' />
        New workspace
      </button>
    </div>
  );
}

export default function WorkspaceSwitcher05() {
  const [workspaces, setWorkspaces] = useState(FIRST_WORKSPACES);
  const [chosen, setChosen] = useState(FIRST_WORKSPACES[0]);
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const hint = countText(workspaces.length, 'workspace', 'workspaces');

  function followOpen(next: boolean) {
    setIsOpen(next);
    if (next) {
      setIsCreating(false);
    }
  }

  function choose(name: string) {
    setChosen(name);
    setIsOpen(false);
  }

  function create(name: string) {
    setWorkspaces([...workspaces, name]);
    setIsCreating(false);
    choose(name);
    toast.success('Workspace created');
  }

  return (
    <div className='w-full max-w-72'>
      <Popover open={isOpen} onOpenChange={(next) => followOpen(next)}>
        <PopoverTrigger className={SWITCH_TRIGGER}>
          <WorkspaceFace name={chosen} hint={hint} />
          <ChevronsUpDownIcon className={SWITCH_CHEVRON} />
        </PopoverTrigger>
        <PopoverContent align='start' className='w-72 p-1'>
          <AnimatedSize>
            {isCreating && (
              <CreateForm
                workspaces={workspaces}
                onCreate={create}
                onCancel={() => setIsCreating(false)}
              />
            )}
            {!isCreating && (
              <WorkspaceList
                workspaces={workspaces}
                chosen={chosen}
                onChoose={choose}
                onNew={() => setIsCreating(true)}
              />
            )}
          </AnimatedSize>
        </PopoverContent>
      </Popover>
    </div>
  );
}

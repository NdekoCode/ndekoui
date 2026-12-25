'use client';

import { useState } from 'react';

import {
  ChevronsUpDownIcon,
  LockIcon,
  SettingsIcon,
  UserIcon,
  UserRoundPlusIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { Kbd, KbdGroup } from '@/registry/ndeko/ui/kbd';

import { FACE_CHEVRON, FACE_TRIGGER, Face, FaceStage } from './_parts/face';

type Action = {
  label: string;
  icon: Icon;
  letter: string;
  done: string;
};

const ACTIONS: Action[] = [
  { label: 'Profile', icon: UserIcon, letter: 'P', done: 'Profile opened' },
  {
    label: 'Preferences',
    icon: SettingsIcon,
    letter: 'E',
    done: 'Preferences opened',
  },
  {
    label: 'Invite a colleague',
    icon: UserRoundPlusIcon,
    letter: 'I',
    done: 'Invitation form opened',
  },
  {
    label: 'Lock the screen',
    icon: LockIcon,
    letter: 'L',
    done: 'Screen locked',
  },
];

function actionFor(key: string) {
  const letter = key.toUpperCase();
  return ACTIONS.find((action) => action.letter === letter);
}

export default function UserMenu09() {
  const [isOpen, setIsOpen] = useState(false);
  const [last, setLast] = useState('Press Shift and a letter');

  function run(action: Action) {
    setLast(action.done);
    setIsOpen(false);
  }

  function followKeys(event: React.KeyboardEvent) {
    if (!event.shiftKey) {
      return;
    }
    const action = actionFor(event.key);
    if (!action) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    run(action);
  }

  // NOTE: the open menu is a React child of this box, so its keys pass here first, before the menu searches its rows by letter.
  return (
    <div
      className='flex w-full max-w-64 flex-col gap-2'
      onKeyDownCapture={followKeys}
    >
      <FaceStage>
        <DropdownMenu open={isOpen} onOpenChange={(next) => setIsOpen(next)}>
          <DropdownMenuTrigger className={FACE_TRIGGER}>
            <Face name='Mika Sorel' hint='mika@halden.example' />
            <ChevronsUpDownIcon className={FACE_CHEVRON} />
          </DropdownMenuTrigger>
          <DropdownMenuContent className='w-61'>
            {ACTIONS.map((action) => (
              <DropdownMenuItem key={action.label} onClick={() => run(action)}>
                <action.icon />
                {action.label}
                <DropdownMenuShortcut>
                  <KbdGroup>
                    <Kbd>Shift</Kbd>
                    <Kbd>{action.letter}</Kbd>
                  </KbdGroup>
                </DropdownMenuShortcut>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </FaceStage>
      <p role='status' className='text-muted-foreground px-3 text-xs'>
        {last}
      </p>
    </div>
  );
}

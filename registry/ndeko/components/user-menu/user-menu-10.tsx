'use client';

import { useState } from 'react';

import {
  ChevronsUpDownIcon,
  FileTextIcon,
  LogInIcon,
  LogOutIcon,
  SettingsIcon,
} from '@/registry/ndeko/lib/icons';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/registry/ndeko/ui/alert-dialog';
import { Button } from '@/registry/ndeko/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

import {
  FACE_CHEVRON,
  FACE_TRIGGER,
  Face,
  FaceStage,
  notice,
} from './_parts/face';

const DRAFTS = 2;

const SIGNED_OUT =
  'flex flex-col items-center gap-3 px-3 py-5 text-center transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none';

export default function UserMenu10() {
  const [isAsking, setIsAsking] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(true);

  return (
    <FaceStage>
      {isSignedIn && (
        <DropdownMenu>
          <DropdownMenuTrigger className={FACE_TRIGGER}>
            <Face name='Rosa Lind' hint={`${DRAFTS} drafts waiting`} />
            <ChevronsUpDownIcon className={FACE_CHEVRON} />
          </DropdownMenuTrigger>
          <DropdownMenuContent className='w-61'>
            <DropdownMenuItem onClick={notice('Your drafts would open here')}>
              <FileTextIcon />
              Drafts
              <DropdownMenuShortcut>{DRAFTS}</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={notice('The preferences would open here')}
            >
              <SettingsIcon />
              Preferences
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setIsAsking(true)}>
              <LogOutIcon />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {!isSignedIn && (
        <div className={SIGNED_OUT}>
          <p className='text-[13px] font-medium'>You are signed out</p>
          <Button variant='outline' onClick={() => setIsSignedIn(true)}>
            <LogInIcon />
            Sign back in
          </Button>
        </div>
      )}
      <AlertDialog open={isAsking} onOpenChange={(next) => setIsAsking(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out of Halden</AlertDialogTitle>
            <AlertDialogDescription>
              {DRAFTS} drafts are not sent yet. They stay on this computer until
              you come back.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Stay signed in</AlertDialogCancel>
            <AlertDialogAction onClick={() => setIsSignedIn(false)}>
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </FaceStage>
  );
}

'use client';

import {
  ChevronsUpDownIcon,
  LifeBuoyIcon,
  LogOutIcon,
  SettingsIcon,
  UserIcon,
  UserRoundPlusIcon,
} from '@/registry/ndeko/lib/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

import {
  FACE_CHEVRON,
  FACE_TRIGGER,
  Face,
  FaceStage,
  notice,
} from './_parts/face';

export default function UserMenu01() {
  return (
    <FaceStage>
      <DropdownMenu>
        <DropdownMenuTrigger className={FACE_TRIGGER}>
          <Face name='Naomi Adler' hint='Business plan' />
          <ChevronsUpDownIcon className={FACE_CHEVRON} />
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-61'>
          <DropdownMenuLabel className='truncate'>
            naomi@halden.example
          </DropdownMenuLabel>
          <DropdownMenuItem onClick={notice('Your profile would open here')}>
            <UserIcon />
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem onClick={notice('The preferences would open here')}>
            <SettingsIcon />
            Preferences
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={notice('The invitation form would open here')}
          >
            <UserRoundPlusIcon />
            Invite a colleague
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={notice('The help center would open here')}>
            <LifeBuoyIcon />
            Help center
          </DropdownMenuItem>
          <DropdownMenuItem onClick={notice('You would be signed out here')}>
            <LogOutIcon />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </FaceStage>
  );
}

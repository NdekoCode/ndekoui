'use client';

import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { useId, useState } from 'react';

import {
  ChevronsUpDownIcon,
  LogOutIcon,
  MonitorIcon,
  MoonIcon,
  SettingsIcon,
  SunIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

import {
  FACE_CHEVRON,
  FACE_TRIGGER,
  Face,
  FaceStage,
  notice,
} from './_parts/face';

type Theme = {
  id: string;
  label: string;
  icon: Icon;
  hint: string;
};

const THEMES: Theme[] = [
  {
    id: 'system',
    label: 'System',
    icon: MonitorIcon,
    hint: 'Follows your device',
  },
  {
    id: 'light',
    label: 'Light',
    icon: SunIcon,
    hint: 'Light, day and night',
  },
  { id: 'dark', label: 'Dark', icon: MoonIcon, hint: 'Dark, day and night' },
];

const TILES = 'grid grid-cols-3 gap-1 px-1 pt-0.5 pb-1.5';

const TILE =
  'text-muted-foreground hover:bg-foreground/[0.04] focus-visible:ring-ring/25 aria-checked:bg-foreground/[0.07] aria-checked:text-foreground flex h-15 flex-col items-center justify-center gap-1.5 rounded-md text-xs font-medium outline-none transition-[background-color,color,scale] duration-150 focus-visible:ring-[3px] active:scale-[0.97] motion-reduce:active:scale-100 [&_svg]:size-4';

const ROW =
  'hover:bg-foreground/5 focus-visible:ring-ring/25 flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:text-muted-foreground [&_svg]:size-4';

function themeOf(id: string) {
  const found = THEMES.find((theme) => theme.id === id);
  return found ?? THEMES[0];
}

export default function UserMenu03() {
  const labelId = useId();
  const [chosen, setChosen] = useState(THEMES[0].id);

  return (
    <FaceStage>
      <Popover>
        <PopoverTrigger className={FACE_TRIGGER}>
          <Face name='Mika Sorel' hint={themeOf(chosen).hint} />
          <ChevronsUpDownIcon className={FACE_CHEVRON} />
        </PopoverTrigger>
        <PopoverContent align='start' className='w-61 p-1'>
          <p
            id={labelId}
            className='text-muted-foreground px-2 py-1.5 text-xs font-medium'
          >
            Theme
          </p>
          <RadioGroup
            aria-labelledby={labelId}
            value={chosen}
            onValueChange={(next) => setChosen(next)}
            className={TILES}
          >
            {THEMES.map((theme) => (
              <Radio.Root
                key={theme.id}
                value={theme.id}
                nativeButton
                render={<button type='button' />}
                className={TILE}
              >
                <theme.icon />
                {theme.label}
              </Radio.Root>
            ))}
          </RadioGroup>
          <button
            type='button'
            className={ROW}
            onClick={notice('The preferences would open here')}
          >
            <SettingsIcon />
            Preferences
          </button>
          <button
            type='button'
            className={ROW}
            onClick={notice('You would be signed out here')}
          >
            <LogOutIcon />
            Sign out
          </button>
        </PopoverContent>
      </Popover>
    </FaceStage>
  );
}

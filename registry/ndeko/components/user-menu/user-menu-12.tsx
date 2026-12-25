'use client';

import { useState } from 'react';

import { ChevronsUpDownIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { clockOf, useCountdown } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Switch } from '@/registry/ndeko/ui/switch';

import { FACE_CHEVRON, FACE_TRIGGER, Face, FaceStage } from './_parts/face';

type Presence = 'online' | 'away' | 'hidden';

const PRESENCE_LABEL: Record<Presence, string> = {
  online: 'Online',
  away: 'Away',
  hidden: 'Shown as offline',
};

const PRESENCE_DOT: Record<Presence, string> = {
  online: 'bg-success',
  away: 'bg-warning',
  hidden: 'bg-muted-foreground/60',
};

const PRESENCES: Segment<Presence>[] = [
  { value: 'online', label: 'Online' },
  { value: 'away', label: 'Away' },
  { value: 'hidden', label: 'Hidden' },
];

type FocusLength = '25' | '50' | '90';

const LENGTHS: Segment<FocusLength>[] = [
  { value: '25', label: '25 min' },
  { value: '50', label: '50 min' },
  { value: '90', label: '90 min' },
];

function hintOf(presence: Presence, secondsLeft: number) {
  if (secondsLeft > 0) {
    return `Focusing, ${clockOf(secondsLeft)} left`;
  }
  return PRESENCE_LABEL[presence];
}

function dotOf(presence: Presence, isFocusing: boolean) {
  if (isFocusing) {
    return 'bg-info';
  }
  return PRESENCE_DOT[presence];
}

const FACE_DOT =
  'ring-card absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 transition-colors duration-150';

const SECTION = 'flex flex-col gap-2';

const HEADING = 'text-muted-foreground text-xs font-medium';

export default function UserMenu12() {
  const [presence, setPresence] = useState<Presence>('online');
  const [length, setLength] = useState<FocusLength>('25');
  const [isMuted, setIsMuted] = useState(true);
  const [secondsLeft, setSecondsLeft] = useCountdown();
  const isFocusing = secondsLeft > 0;

  function startFocus() {
    const minutes = Number(length);
    setSecondsLeft(minutes * 60);
  }

  return (
    <FaceStage>
      <Popover>
        <PopoverTrigger className={FACE_TRIGGER}>
          <Face name='Tove Amsel' hint={hintOf(presence, secondsLeft)}>
            <span className={cn(FACE_DOT, dotOf(presence, isFocusing))} />
          </Face>
          <ChevronsUpDownIcon className={FACE_CHEVRON} />
        </PopoverTrigger>
        <PopoverContent align='start' className='flex w-72 flex-col gap-4 p-3'>
          <div className={SECTION}>
            <p className={HEADING}>Presence</p>
            <Segments
              label='Presence'
              value={presence}
              segments={PRESENCES}
              onValueChange={setPresence}
              className='w-full'
              itemClassName='flex-1'
            />
          </div>
          <div className={SECTION}>
            <p className={HEADING}>Focus</p>
            {isFocusing && (
              <div className='bg-info/10 flex items-center justify-between gap-3 rounded-lg p-3'>
                <span className='text-info-foreground text-lg font-semibold tabular-nums'>
                  {clockOf(secondsLeft)}
                </span>
                <Button variant='outline' onClick={() => setSecondsLeft(0)}>
                  End focus
                </Button>
              </div>
            )}
            {!isFocusing && (
              <>
                <Segments
                  label='Length of the focus'
                  value={length}
                  segments={LENGTHS}
                  onValueChange={setLength}
                  className='w-full'
                  itemClassName='flex-1'
                />
                <Button className='w-full' onClick={startFocus}>
                  Start focus
                </Button>
              </>
            )}
          </div>
          <label className='flex items-center justify-between gap-3 text-[13px]'>
            Hold notifications while I focus
            <Switch
              checked={isMuted}
              onCheckedChange={(next) => setIsMuted(next)}
            />
          </label>
        </PopoverContent>
      </Popover>
    </FaceStage>
  );
}

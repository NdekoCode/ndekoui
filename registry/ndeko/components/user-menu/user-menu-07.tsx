'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import {
  ChevronsUpDownIcon,
  LogOutIcon,
  ReceiptIcon,
} from '@/registry/ndeko/lib/icons';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';
import { Progress, ProgressLabel } from '@/registry/ndeko/ui/progress';

import {
  FACE_CHEVRON,
  FACE_TRIGGER,
  Face,
  FaceStage,
  notice,
} from './_parts/face';

type Meter = {
  label: string;
  used: number;
  limit: number;
};

type Plan = {
  label: string;
  advice: string;
  meters: Meter[];
};

const STARTER: Plan = {
  label: 'Starter plan',
  advice: '8 parcels left this month. Illustrative numbers.',
  meters: [
    { label: 'Parcels', used: 92, limit: 100 },
    { label: 'Seats', used: 2, limit: 3 },
  ],
};

const TEAM: Plan = {
  label: 'Team plan',
  advice: 'Plenty of room this month. Illustrative numbers.',
  meters: [
    { label: 'Parcels', used: 92, limit: 1000 },
    { label: 'Seats', used: 2, limit: 20 },
  ],
};

const CARD = 'bg-foreground/[0.03] flex flex-col gap-3 rounded-lg p-3';

const ROW =
  'hover:bg-foreground/5 focus-visible:ring-ring/25 flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:text-muted-foreground [&_svg]:size-4';

type MeterRowProps = {
  meter: Meter;
};

function MeterRow({ meter }: MeterRowProps) {
  return (
    <Progress value={meter.used} max={meter.limit}>
      <div className='flex w-full items-center justify-between gap-2'>
        <ProgressLabel className='text-xs'>{meter.label}</ProgressLabel>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {meter.used} of {meter.limit}
        </span>
      </div>
    </Progress>
  );
}

export default function UserMenu07() {
  const [plan, setPlan] = useState(STARTER);
  const isStarter = plan === STARTER;

  function upgrade() {
    setPlan(TEAM);
    toast.success('You are now on the Team plan');
  }

  return (
    <FaceStage>
      <Popover>
        <PopoverTrigger className={FACE_TRIGGER}>
          <Face name='Tove Amsel' hint={plan.label} />
          <ChevronsUpDownIcon className={FACE_CHEVRON} />
        </PopoverTrigger>
        <PopoverContent
          align='start'
          className='flex w-68 flex-col gap-1 p-1.5'
        >
          <div className={CARD}>
            <div className='flex items-center justify-between gap-2'>
              <PopoverTitle className='text-[13px] font-medium'>
                Usage
              </PopoverTitle>
              <Badge variant='secondary'>{plan.label}</Badge>
            </div>
            {plan.meters.map((meter) => (
              <MeterRow key={meter.label} meter={meter} />
            ))}
            <PopoverDescription className='text-xs'>
              {plan.advice}
            </PopoverDescription>
            {isStarter && (
              <Button className='w-full' onClick={upgrade}>
                Upgrade to Team
              </Button>
            )}
            {!isStarter && (
              <Button
                variant='outline'
                className='w-full'
                onClick={() => setPlan(STARTER)}
              >
                Go back to Starter
              </Button>
            )}
          </div>
          <button
            type='button'
            className={ROW}
            onClick={notice('Your invoices would open here')}
          >
            <ReceiptIcon />
            Invoices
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

'use client';

import { useId, useState } from 'react';

import { ChevronDownIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { ColorPicker } from '@/registry/ndeko/ui/color-picker';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

import { CHIP, colorOf, fillStyleOf } from './_parts/surface';

const SWATCHES = [
  '#4F46E5',
  '#0E7490',
  '#15803D',
  '#B45309',
  '#BE123C',
  '#7E22CE',
  '#475569',
];

const FIRST_COLOR = colorOf('#4F46E5');

const FIELD =
  'bg-card hairline-ring ring-foreground/12 hover:bg-foreground/[0.02] focus-visible:ring-ring/30 flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left text-sm shadow-[0_1px_2px_rgb(0_0_0/0.05)] outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-[3px]';

export default function ColorPicker01() {
  const labelId = useId();
  const valueId = useId();
  const [color, setColor] = useState(FIRST_COLOR);

  return (
    <div className='flex w-full max-w-xs flex-col gap-1.5'>
      <span id={labelId} className='text-[13px] font-medium'>
        Label color
      </span>
      <Popover>
        <PopoverTrigger
          className={FIELD}
          aria-labelledby={`${labelId} ${valueId}`}
        >
          <span className={cn(CHIP, 'size-5')} style={fillStyleOf(color)} />
          <span id={valueId} className='flex-1 truncate tabular-nums'>
            {color.hex()}
          </span>
          <ChevronDownIcon className='text-muted-foreground size-4' />
        </PopoverTrigger>
        <PopoverContent className='w-72 p-3'>
          <ColorPicker
            value={color}
            onValueChange={setColor}
            swatches={SWATCHES}
            showAlpha={false}
          />
        </PopoverContent>
      </Popover>
      <p className='text-muted-foreground text-xs'>
        Used on the calendar and in the sidebar.
      </p>
    </div>
  );
}

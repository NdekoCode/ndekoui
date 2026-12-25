'use client';

import { useState } from 'react';

import { RotateCcwIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { ColorPicker } from '@/registry/ndeko/ui/color-picker';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';

import { CARD, colorOf, fillStyleOf } from './_parts/surface';

const SWATCHES = [
  '#1E293B',
  '#2563EB',
  '#0D9488',
  '#65A30D',
  '#EAB308',
  '#EA580C',
  '#DB2777',
];

const FIRST_COLOR = colorOf('#0D9488').withAlpha(0.85);

const COMPARE =
  'hairline-ring ring-foreground/10 flex h-14 overflow-hidden rounded-lg';

const HALF = 'flex flex-1 items-end p-1.5 text-[11px]';

const HALF_NAME = 'rounded-md bg-black/60 px-1.5 py-0.5 text-white';

export default function ColorPicker03() {
  const [color, setColor] = useState(FIRST_COLOR);
  const isSame = color.hex() === FIRST_COLOR.hex();

  return (
    <section
      aria-label='Color panel'
      className={cn(CARD, 'flex w-full max-w-xs flex-col gap-4 p-4')}
    >
      <div className='flex h-7 items-center justify-between'>
        <h3 className='text-sm font-medium'>Fill</h3>
        <Button
          variant='ghost'
          size='sm'
          className='text-muted-foreground'
          disabled={isSame}
          onClick={() => setColor(FIRST_COLOR)}
        >
          <RotateCcwIcon />
          Reset
        </Button>
      </div>
      <div className={COMPARE}>
        <span className={HALF} style={fillStyleOf(FIRST_COLOR)}>
          <span className={HALF_NAME}>Before</span>
        </span>
        <span className={HALF} style={fillStyleOf(color)}>
          <span className={HALF_NAME}>Now</span>
        </span>
      </div>
      <ColorPicker value={color} onValueChange={setColor} swatches={SWATCHES} />
      <div className='bg-foreground/[0.03] flex items-center gap-2 rounded-md py-1 pr-1 pl-2.5'>
        <code className='min-w-0 flex-1 truncate font-mono text-xs'>
          {color.css()}
        </code>
        <CopyButton text={color.css()} label='Copy the CSS value' />
      </div>
    </section>
  );
}

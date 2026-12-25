'use client';

import { BankIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Sparkline } from '@/registry/ndeko/ui/sparkline';

import { TAKINGS } from './data';
import { heldOf, onTheWayOf, type DeskProps } from './model';
import { moneyOf } from './money';

type SideProps = {
  label: string;
  value: string;
  hint: string;
};

function Side({ label, value, hint }: SideProps) {
  return (
    <div className='min-w-0'>
      <p className='text-muted-foreground text-xs'>{label}</p>
      <p className='mt-0.5 text-[13px] font-medium tabular-nums'>{value}</p>
      <p className='text-muted-foreground hidden text-xs @4xl:block'>{hint}</p>
    </div>
  );
}

export function Balance({ desk, setDesk }: DeskProps) {
  const { available } = desk;

  function askPayout() {
    setDesk((current) => ({ ...current, isPayingOut: true }));
  }

  return (
    <section
      aria-label='Balance'
      className='bg-card hairline-ring ring-border grid shrink-0 grid-cols-[1fr_auto] items-center gap-x-8 gap-y-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] @3xl:grid-cols-[auto_1fr_auto]'
    >
      <div>
        <p className='text-muted-foreground text-xs'>Available, illustrative</p>
        <p className='mt-0.5 text-2xl font-semibold tabular-nums'>
          {moneyOf(available)}
        </p>
      </div>
      <div className='order-last col-span-2 grid grid-cols-2 gap-6 @3xl:order-none @3xl:col-span-1 @3xl:grid-cols-[auto_auto_1fr] @3xl:items-center'>
        <Side
          label='On the way'
          value={moneyOf(onTheWayOf(desk))}
          hint='To your bank'
        />
        <Side
          label='Held'
          value={moneyOf(heldOf(desk))}
          hint='Until disputes close'
        />
        <div className='hidden max-w-64 min-w-0 @4xl:block'>
          <Sparkline
            values={TAKINGS}
            label='Takings of the last 14 days'
            tone='brand'
            isArea
            height={40}
          />
        </div>
      </div>
      <Button disabled={available === 0} onClick={askPayout}>
        <BankIcon />
        Pay out
      </Button>
    </section>
  );
}

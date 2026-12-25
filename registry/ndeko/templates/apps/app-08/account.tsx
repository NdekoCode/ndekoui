'use client';

import { XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { LISTINGS, type Lot } from './data';
import { groupedOf, moneyOf, priceOf, signedMoneyOf } from './format';
import { moveLookOf, PANEL_TITLE, SIDE_LOOK } from './looks';
import {
  cancelOrder,
  closeLot,
  gainOf,
  openListing,
  SIDE_LABEL,
  valueOf,
  type DeskProps,
} from './model';

const CELL = 'py-1.5 text-end tabular-nums';

const EMPTY = 'text-muted-foreground px-3 pb-4 text-xs';

type LotLineProps = DeskProps & {
  lot: Lot;
};

function LotLine({ lot, desk, act }: LotLineProps) {
  const { listing } = lot;
  const { symbol } = LISTINGS[listing];
  const gain = gainOf(desk, lot);

  return (
    <tr className='hairline-t border-border'>
      <td className='py-1.5 ps-3'>
        <button
          type='button'
          onClick={() => act((current) => openListing(current, listing))}
          className='focus-visible:ring-ring/25 cursor-pointer rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-[3px]'
        >
          {symbol}
        </button>
      </td>
      <td className={CELL}>{groupedOf(lot.shares)}</td>
      <td className={cn(CELL, 'hidden @lg:table-cell')}>
        {priceOf(lot.average)}
      </td>
      <td className={cn(CELL, 'hidden @lg:table-cell')}>
        {moneyOf(valueOf(desk, lot))}
      </td>
      <td className={cn(CELL, moveLookOf(gain >= 0))}>{signedMoneyOf(gain)}</td>
      <td className='py-1 ps-3 pe-2 text-end'>
        <Button
          variant='ghost'
          size='sm'
          aria-label={`Sell all ${symbol}`}
          onClick={() => act((current) => closeLot(current, listing))}
        >
          Close
        </Button>
      </td>
    </tr>
  );
}

export function Positions({ desk, act }: DeskProps) {
  const isEmpty = desk.lots.length === 0;

  return (
    <>
      <h2 className={PANEL_TITLE}>Positions</h2>
      {isEmpty && (
        <p className={EMPTY}>Nothing held. A filled buy order shows up here.</p>
      )}
      {!isEmpty && (
        <div className='overflow-x-auto'>
          <table className='w-full text-[13px]'>
            <thead className='text-muted-foreground text-xs'>
              <tr>
                <th scope='col' className='ps-3 pb-1.5 text-start font-normal'>
                  Symbol
                </th>
                <th scope='col' className='pb-1.5 text-end font-normal'>
                  Shares
                </th>
                <th
                  scope='col'
                  className='hidden pb-1.5 text-end font-normal @lg:table-cell'
                >
                  Average
                </th>
                <th
                  scope='col'
                  className='hidden pb-1.5 text-end font-normal @lg:table-cell'
                >
                  Value
                </th>
                <th scope='col' className='pb-1.5 text-end font-normal'>
                  Gain
                </th>
                <th scope='col' className='pe-3'>
                  <span className='sr-only'>Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {desk.lots.map((lot) => (
                <LotLine key={lot.listing} lot={lot} desk={desk} act={act} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function Orders({ desk, act }: DeskProps) {
  const { orders, fills } = desk;
  const hasNoOrder = orders.length === 0;
  const hasNoFill = fills.length === 0;

  return (
    <>
      <h2 className={PANEL_TITLE}>Waiting orders</h2>
      {hasNoOrder && <p className={EMPTY}>No limit order is waiting.</p>}
      <ul className='flex flex-col gap-px px-3 text-[13px]'>
        {orders.map(({ id, listing, side, shares, limit }) => (
          <li key={id} className='flex min-h-8 items-center gap-2'>
            <span className={SIDE_LOOK[side]}>{SIDE_LABEL[side]}</span>
            <span className='min-w-0 flex-1 truncate tabular-nums'>
              {LISTINGS[listing].symbol}, {shares} at {priceOf(limit)}
            </span>
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label={`Cancel the ${LISTINGS[listing].symbol} order`}
              onClick={() => act((current) => cancelOrder(current, id))}
            >
              <XIcon />
            </Button>
          </li>
        ))}
      </ul>
      <h2 className={PANEL_TITLE}>Filled this session</h2>
      {hasNoFill && (
        <p className={EMPTY}>Your fills are listed here, newest first.</p>
      )}
      <ul className='flex flex-col gap-px px-3 pb-3 text-[13px]'>
        {fills.map((fill) => (
          <li key={fill.id} className='flex min-h-7 items-center gap-2'>
            <span className={SIDE_LOOK[fill.side]}>
              {SIDE_LABEL[fill.side]}
            </span>
            <span className='min-w-0 flex-1 truncate tabular-nums'>
              {fill.text}
            </span>
            <span className='text-muted-foreground text-xs tabular-nums'>
              {fill.time}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

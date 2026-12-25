'use client';

import { useState } from 'react';

import { Columns3Icon, RotateCcwIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Sortable } from '@/registry/ndeko/ui/sortable';
import { Switch } from '@/registry/ndeko/ui/switch';

import {
  ColumnHeads,
  GRID_CARD,
  HINT,
  OrderCells,
  ROW,
  TOOLBAR,
} from './_parts/cells';
import { COLUMNS, COLUMN_LABEL, ORDERS, type Column } from './_parts/orders';

const PANEL =
  'hairline-t border-border flex flex-col gap-2 p-3 transition-opacity duration-200 starting:opacity-0 md:hairline-l md:w-60 md:shrink-0 md:border-t-0';

const VIEWS: { name: string; columns: Column[] }[] = [
  { name: 'Everything', columns: COLUMNS },
  { name: 'Money', columns: ['customer', 'amount', 'due'] },
  { name: 'Packing', columns: ['due', 'customer', 'status', 'region'] },
];

type Choice = {
  column: Column;
  isShown: boolean;
};

function choicesOf(columns: Column[]): Choice[] {
  const hidden = COLUMNS.filter((column) => !columns.includes(column));
  return [
    ...columns.map((column) => ({ column, isShown: true })),
    ...hidden.map((column) => ({ column, isShown: false })),
  ];
}

function labelOf(choice: Choice) {
  return COLUMN_LABEL[choice.column];
}

function variantOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'secondary';
  }
  return 'ghost';
}

export default function DataGrid06() {
  const [choices, setChoices] = useState(() => choicesOf(COLUMNS));
  const [isOpen, setIsOpen] = useState(true);
  const shown = choices.filter((choice) => choice.isShown);
  const columns = shown.map((choice) => choice.column);

  function show(column: Column, isShown: boolean) {
    const next = choices.map((choice) => {
      if (choice.column !== column) {
        return choice;
      }
      return { column, isShown };
    });
    setChoices(next);
  }

  function choiceRow(choice: Choice) {
    const isOnlyOne = choice.isShown && columns.length === 1;

    return (
      <div className='flex h-8 min-w-0 flex-1 items-center gap-2 pe-2'>
        <span className='min-w-0 flex-1 truncate text-[13px]'>
          {labelOf(choice)}
        </span>
        <Switch
          checked={choice.isShown}
          disabled={isOnlyOne}
          aria-label={`Show ${labelOf(choice)}`}
          onCheckedChange={(isShown) => show(choice.column, isShown)}
        />
      </div>
    );
  }

  return (
    <section
      aria-label='Orders with chosen columns'
      className={cn(GRID_CARD, 'max-w-4xl')}
    >
      <div className={TOOLBAR}>
        <div
          role='group'
          aria-label='Saved views'
          className='flex flex-wrap items-center gap-1'
        >
          {VIEWS.map((view) => {
            const isCurrent = view.columns.join() === columns.join();
            return (
              <Button
                key={view.name}
                variant={variantOf(isCurrent)}
                size='sm'
                aria-pressed={isCurrent}
                onClick={() => setChoices(choicesOf(view.columns))}
              >
                {view.name}
              </Button>
            );
          })}
        </div>
        <Button
          variant='outline'
          size='sm'
          className='ml-auto'
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          <Columns3Icon />
          Columns
        </Button>
      </div>
      <div className='flex flex-col-reverse md:flex-row'>
        <div
          role='group'
          tabIndex={0}
          aria-label='Orders'
          className='hairline-t border-border focus-visible:ring-ring/25 min-w-0 flex-1 overflow-x-auto outline-none focus-visible:ring-[3px] focus-visible:ring-inset'
        >
          <table className='w-full min-w-md border-separate border-spacing-0'>
            <thead>
              <tr>
                <ColumnHeads columns={columns} />
              </tr>
            </thead>
            <tbody className='[&>tr:last-child>td]:border-b-0'>
              {ORDERS.slice(0, 7).map((order) => (
                <tr key={order.id} className={ROW}>
                  <OrderCells order={order} columns={columns} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {isOpen && (
          <aside aria-label='Choose columns' className={PANEL}>
            <div className='flex h-7 items-center justify-between'>
              <p role='status' className={cn(HINT, 'tabular-nums')}>
                {`${columns.length} of ${choices.length} columns`}
              </p>
              <Button
                variant='ghost'
                size='icon-sm'
                aria-label='Bring back the first columns'
                onClick={() => setChoices(choicesOf(COLUMNS))}
              >
                <RotateCcwIcon />
              </Button>
            </div>
            <Sortable
              items={choices}
              aria-label='Columns in order'
              hasHandle
              onReorder={setChoices}
              getKey={(choice) => choice.column}
              getLabel={labelOf}
              renderItem={choiceRow}
            />
          </aside>
        )}
      </div>
    </section>
  );
}

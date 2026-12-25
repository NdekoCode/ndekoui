'use client';

import { useId, useRef, useState } from 'react';

import { CircleAlertIcon, UndoIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Kbd } from '@/registry/ndeko/ui/kbd';

import { GRID_CARD, HEAD, HINT, TOOLBAR } from './_parts/cells';
import { amountText, groupedDigits } from './_parts/orders';

const FIELDS = ['Item', 'Code', 'On hand', 'Reorder at', 'Unit cost'];

const CELL =
  'hairline-b hairline-r border-border relative h-9 cursor-cell truncate px-3 text-[13px] select-none last:border-r-0';

const ACTIVE =
  'group-focus-within/grid:inset-ring-2 group-focus-within/grid:inset-ring-primary bg-primary/[0.05]';

const EDITOR =
  'bg-card text-foreground absolute inset-0 z-10 w-full px-3 text-base outline-none inset-ring-2 inset-ring-primary aria-invalid:inset-ring-destructive md:text-[13px]';

const ON_HAND = 2;

const REORDER_AT = 3;

const UNIT_COST = 4;

const FIRST_RECORDS = [
  ['Rye flour, 25 kg', 'FL-204', '48', '20', '31'],
  ['Spelt flour, 25 kg', 'FL-211', '12', '15', '44'],
  ['Sea salt, 10 kg', 'SA-018', '63', '25', '12'],
  ['Dried yeast, 5 kg', 'YE-090', '9', '12', '27'],
  ['Poppy seed, 5 kg', 'SE-142', '21', '10', '19'],
  ['Barley malt, 10 l', 'MA-077', '17', '8', '36'],
];

type Place = {
  row: number;
  field: number;
};

type Change = {
  place: Place;
  text: string;
};

type Sheet = {
  records: string[][];
  active: Place;
  draft: string | null;
  problem: string | null;
  changes: Change[];
};

type Pressed = {
  sheet: Sheet;
  isHandled: boolean;
};

const FIRST_SHEET: Sheet = {
  records: FIRST_RECORDS,
  active: { row: 0, field: ON_HAND },
  draft: null,
  problem: null,
  changes: [],
};

function isWholeNumber(text: string) {
  return /^\d+$/.test(text);
}

function alignClassOf(field: number) {
  if (field >= ON_HAND) {
    return 'text-right tabular-nums';
  }
  return 'text-left';
}

function shownTextOf(field: number, text: string) {
  if (field < ON_HAND || !isWholeNumber(text)) {
    return text;
  }
  if (field === UNIT_COST) {
    return amountText(Number(text));
  }
  return groupedDigits(Number(text));
}

function problemOf(field: number, text: string) {
  if (text === '') {
    return 'This cell needs a value';
  }
  if (field >= ON_HAND && !isWholeNumber(text)) {
    return 'Enter a whole number, like 24';
  }
  return null;
}

function isSamePlace(first: Place, second: Place) {
  return first.row === second.row && first.field === second.field;
}

function isLow(record: string[]) {
  return Number(record[ON_HAND]) <= Number(record[REORDER_AT]);
}

function clamped(value: number, last: number) {
  return Math.min(Math.max(value, 0), last);
}

function movedBy(sheet: Sheet, rows: number, fields: number): Sheet {
  const row = clamped(sheet.active.row + rows, sheet.records.length - 1);
  const field = clamped(sheet.active.field + fields, FIELDS.length - 1);
  return { ...sheet, active: { row, field } };
}

/** Tab goes through the cells in reading order and leaves the grid at either end. */
function stepped(sheet: Sheet, isBack: boolean): Pressed {
  const position = sheet.active.row * FIELDS.length + sheet.active.field;
  let next = position + 1;
  if (isBack) {
    next = position - 1;
  }
  const isLeaving = next < 0 || next >= sheet.records.length * FIELDS.length;
  if (isLeaving) {
    return { sheet, isHandled: false };
  }
  const row = Math.floor(next / FIELDS.length);
  const field = next % FIELDS.length;
  return { sheet: { ...sheet, active: { row, field } }, isHandled: true };
}

function withText(records: string[][], place: Place, text: string) {
  const record = records[place.row].with(place.field, text);
  return records.with(place.row, record);
}

function editedWith(sheet: Sheet, draft: string | null): Sheet {
  return { ...sheet, draft, problem: null };
}

function edited(sheet: Sheet) {
  const { row, field } = sheet.active;
  return editedWith(sheet, sheet.records[row][field]);
}

/** Keeps the draft open, with its problem, when the text cannot be stored. */
function committed(sheet: Sheet): Sheet {
  if (sheet.draft === null) {
    return sheet;
  }
  const place = sheet.active;
  const text = sheet.draft.trim();
  const problem = problemOf(place.field, text);
  if (problem) {
    return { ...sheet, problem };
  }
  const closed = editedWith(sheet, null);
  const before = sheet.records[place.row][place.field];
  if (before === text) {
    return closed;
  }
  return {
    ...closed,
    records: withText(sheet.records, place, text),
    changes: [...sheet.changes, { place, text: before }],
  };
}

function selectedAt(sheet: Sheet, place: Place) {
  if (isSamePlace(sheet.active, place)) {
    return sheet;
  }
  const next = committed(sheet);
  if (next.draft !== null) {
    return next;
  }
  return { ...next, active: place };
}

function undone(sheet: Sheet): Sheet {
  const change = sheet.changes.at(-1);
  if (!change) {
    return sheet;
  }
  return {
    records: withText(sheet.records, change.place, change.text),
    active: change.place,
    draft: null,
    problem: null,
    changes: sheet.changes.slice(0, -1),
  };
}

function handled(sheet: Sheet): Pressed {
  return { sheet, isHandled: true };
}

function pressedWhileEditing(sheet: Sheet, key: string, isShift: boolean) {
  if (key === 'Escape') {
    return handled(editedWith(sheet, null));
  }
  const isCommitKey = key === 'Enter' || key === 'Tab';
  if (!isCommitKey) {
    return { sheet, isHandled: false };
  }
  const next = committed(sheet);
  if (next.draft !== null) {
    return handled(next);
  }
  if (key === 'Tab') {
    return stepped(next, isShift);
  }
  return handled(movedBy(next, 1, 0));
}

function pressedOnCell(sheet: Sheet, key: string, isShift: boolean) {
  switch (key) {
    case 'ArrowUp':
      return handled(movedBy(sheet, -1, 0));
    case 'ArrowDown':
      return handled(movedBy(sheet, 1, 0));
    case 'ArrowLeft':
      return handled(movedBy(sheet, 0, -1));
    case 'ArrowRight':
      return handled(movedBy(sheet, 0, 1));
    case 'Home':
      return handled(movedBy(sheet, 0, -FIELDS.length));
    case 'End':
      return handled(movedBy(sheet, 0, FIELDS.length));
    case 'Tab':
      return stepped(sheet, isShift);
    case 'Enter':
    case 'F2':
      return handled(edited(sheet));
    case 'Backspace':
    case 'Delete':
      return handled(editedWith(sheet, ''));
  }
  if (key.length === 1) {
    return handled(editedWith(sheet, key));
  }
  return { sheet, isHandled: false };
}

function pressed(sheet: Sheet, event: React.KeyboardEvent): Pressed {
  if (sheet.draft !== null) {
    return pressedWhileEditing(sheet, event.key, event.shiftKey);
  }
  const isCommand = event.ctrlKey || event.metaKey;
  if (isCommand && event.key === 'z') {
    return handled(undone(sheet));
  }
  if (isCommand) {
    return { sheet, isHandled: false };
  }
  return pressedOnCell(sheet, event.key, event.shiftKey);
}

function messageOf(sheet: Sheet) {
  if (sheet.problem) {
    return sheet.problem;
  }
  if (sheet.changes.length === 0) {
    return 'Every cell as received';
  }
  return `${countOf(sheet.changes.length, 'cell')} changed`;
}

export default function DataGrid04() {
  const baseId = useId();
  const gridRef = useRef<HTMLDivElement>(null);
  const [sheet, setSheet] = useState(FIRST_SHEET);
  const isWrong = sheet.problem !== null;

  function cellIdOf(place: Place) {
    return `${baseId}-${place.row}-${place.field}`;
  }

  function pressKey(event: React.KeyboardEvent) {
    const { sheet: next, isHandled } = pressed(sheet, event);
    if (isHandled) {
      event.preventDefault();
    }
    setSheet(next);
    const hasClosed = sheet.draft !== null && next.draft === null;
    if (hasClosed) {
      gridRef.current?.focus();
    }
  }

  function cellView(place: Place) {
    const { row, field } = place;
    const record = sheet.records[row];
    const isActive = isSamePlace(sheet.active, place);
    const marksLow = field === ON_HAND && isLow(record);

    return (
      <td
        key={field}
        id={cellIdOf(place)}
        role='gridcell'
        aria-selected={isActive}
        className={cn(
          CELL,
          alignClassOf(field),
          marksLow && 'text-warning-foreground font-medium',
          isActive && ACTIVE
        )}
        onClick={() => setSheet(selectedAt(sheet, place))}
        onDoubleClick={() => setSheet(edited(sheet))}
      >
        {shownTextOf(field, record[field])}
        {isActive && sheet.draft !== null && (
          <input
            type='text'
            autoFocus
            aria-label={FIELDS[field]}
            aria-invalid={isWrong}
            value={sheet.draft}
            className={cn(EDITOR, alignClassOf(field))}
            onClick={(event) => event.stopPropagation()}
            onDoubleClick={(event) => event.stopPropagation()}
            onChange={(event) =>
              setSheet(editedWith(sheet, event.target.value))
            }
          />
        )}
      </td>
    );
  }

  return (
    <section aria-label='Stock sheet' className={cn(GRID_CARD, 'max-w-3xl')}>
      <div className={TOOLBAR}>
        <h3 className='text-sm font-medium'>Stock</h3>
        <p
          role='status'
          data-wrong={isWrong || undefined}
          className={cn(
            HINT,
            'data-wrong:text-destructive-ink flex items-center gap-1.5'
          )}
        >
          {isWrong && <CircleAlertIcon className='size-3.5' />}
          {messageOf(sheet)}
        </p>
        <Button
          variant='ghost'
          size='sm'
          className='ml-auto'
          disabled={sheet.changes.length === 0}
          onClick={() => setSheet(undone(sheet))}
        >
          <UndoIcon />
          Undo change
        </Button>
      </div>
      <div
        ref={gridRef}
        role='grid'
        tabIndex={0}
        aria-label='Stock, arrow keys move between cells'
        aria-activedescendant={cellIdOf(sheet.active)}
        className='group/grid hairline-t border-border overflow-x-auto outline-none'
        onKeyDown={pressKey}
      >
        <table
          role='presentation'
          className='w-full min-w-xl table-fixed border-separate border-spacing-0'
        >
          <thead>
            <tr role='row'>
              {FIELDS.map((label, field) => (
                <th
                  key={label}
                  role='columnheader'
                  className={cn(HEAD, 'first:w-44', alignClassOf(field))}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className='[&>tr:last-child>td]:border-b-0'>
            {sheet.records.map((_, row) => (
              <tr key={row} role='row'>
                {FIELDS.map((_label, field) => cellView({ row, field }))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p
        className={cn(
          HINT,
          'hairline-t border-border flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2'
        )}
      >
        <span className='flex items-center gap-1.5'>
          <Kbd>Enter</Kbd>
          edit, then go down
        </span>
        <span className='flex items-center gap-1.5'>
          <Kbd>Tab</Kbd>
          next cell
        </span>
        <span className='flex items-center gap-1.5'>
          <Kbd>Esc</Kbd>
          keep the old value
        </span>
      </p>
    </section>
  );
}

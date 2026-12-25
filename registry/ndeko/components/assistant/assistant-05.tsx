'use client';

import { useState } from 'react';

import {
  CheckIcon,
  FileInputIcon,
  RotateCcwIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf, wordsOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { ENTER, HINT, PanelCard, WELL } from './_parts/panel';

const START_TEXT =
  'Table for 4 on Friday at 19:30, under Lind, one guest eats no nuts';

const DAYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

const NAME_MARKS = ['under', 'name'];

const EDGES = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

type State = 'missing' | 'optional' | 'to-check' | 'confirmed';

const STATES = {
  missing: { label: 'Not in the sentence', variant: 'destructive' },
  optional: { label: 'Optional', variant: 'secondary' },
  'to-check': { label: 'To confirm', variant: 'warning' },
  confirmed: { label: 'Confirmed', variant: 'success' },
} as const;

type Field = {
  name: string;
  help: string;
  value: string;
  state: State;
};

function capitalOf(word: string) {
  const first = word.charAt(0).toUpperCase();
  return `${first}${word.slice(1)}`;
}

function nameIn(words: string[]) {
  const mark = words.findIndex((word) =>
    NAME_MARKS.includes(word.toLowerCase())
  );
  if (mark < 0) {
    return '';
  }
  return words.at(mark + 1) ?? '';
}

function dayIn(words: string[]) {
  const lowered = words.map((word) => word.toLowerCase());
  return lowered.find((word) => DAYS.includes(word)) ?? '';
}

function isTime(word: string) {
  const match = /^(\d+):(\d+)$/.exec(word);
  if (!match) {
    return false;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60;
}

function isNumber(word: string) {
  return /^\d+$/.test(word);
}

function noteIn(text: string) {
  const parts = text.split(',').map((part) => part.trim());
  return parts.find((part) => /guest|window/.test(part)) ?? '';
}

function emptyStateOf(name: string): State {
  if (name === 'Note') {
    return 'optional';
  }
  return 'missing';
}

function readField(name: string, help: string, value: string): Field {
  if (value === '') {
    return { name, help, value, state: emptyStateOf(name) };
  }
  return { name, help, value, state: 'to-check' };
}

function readSentence(text: string) {
  const words = wordsOf(text).map((word) => word.replace(EDGES, ''));
  return [
    readField('Name', 'Lind', capitalOf(nameIn(words))),
    readField('Day', 'Friday', capitalOf(dayIn(words))),
    readField('Time', '19:30', words.find(isTime) ?? ''),
    readField('Guests', '4', words.find(isNumber) ?? ''),
    readField('Note', 'Optional', capitalOf(noteIn(text))),
  ];
}

function typedField(field: Field, value: string): Field {
  if (value.trim() === '') {
    return { ...field, value, state: emptyStateOf(field.name) };
  }
  return { ...field, value, state: 'confirmed' };
}

function confirmedField(field: Field): Field {
  if (field.state === 'to-check') {
    return { ...field, state: 'confirmed' };
  }
  return field;
}

function statusOf(open: number) {
  if (open === 0) {
    return 'Everything is confirmed';
  }
  const fields = countOf(open, 'field');
  return `${fields} left to confirm`;
}

function bookingLineOf(fields: Field[]) {
  const [name, day, time, guests] = fields.map((field) => field.value);
  return `Table for ${guests} booked on ${day} at ${time}, under ${name}.`;
}

export default function Assistant05() {
  const [text, setText] = useState(START_TEXT);
  const [fields, setFields] = useState(() => readSentence(START_TEXT));
  const [isBooked, setIsBooked] = useState(false);
  const toCheck = fields.filter((field) => field.state === 'to-check').length;
  const missing = fields.filter((field) => field.state === 'missing').length;
  const open = toCheck + missing;
  const canConfirmAll = toCheck > 0 && missing === 0;

  function restoreExample() {
    setText(START_TEXT);
    setFields(readSentence(START_TEXT));
  }

  return (
    <PanelCard
      className='max-w-xl'
      title='Book from a sentence'
      hint='Say it once, then confirm what was understood.'
      note='Simulated booking. The sentence is read with simple word rules.'
    >
      {isBooked && (
        <div
          role='status'
          className={cn(
            WELL,
            ENTER,
            'flex flex-wrap items-center gap-3 p-4 text-[13px]'
          )}
        >
          <CheckIcon className='text-success-foreground size-4' />
          <span className='min-w-0 flex-1'>{bookingLineOf(fields)}</span>
          <Button variant='outline' onClick={() => setIsBooked(false)}>
            Change it
          </Button>
        </div>
      )}
      {!isBooked && (
        <>
          <div className='flex flex-col gap-2'>
            <Textarea
              value={text}
              aria-label='Your sentence'
              placeholder='Table for 2 on Monday at 20:00, under Berg'
              onChange={(event) => setText(event.target.value)}
            />
            <div className='flex justify-end gap-1.5'>
              <Button variant='ghost' onClick={restoreExample}>
                <RotateCcwIcon />
                Use the example
              </Button>
              <Button
                variant='outline'
                onClick={() => setFields(readSentence(text))}
              >
                <FileInputIcon />
                Fill the form
              </Button>
            </div>
          </div>
          <div className='flex flex-col gap-1.5'>
            {fields.map((field, index) => (
              <div
                key={field.name}
                className={cn(
                  WELL,
                  'grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 p-2.5'
                )}
              >
                <span className='text-[13px] font-medium'>{field.name}</span>
                <Input
                  value={field.value}
                  className='bg-card'
                  aria-label={field.name}
                  placeholder={field.help}
                  onValueChange={(value) =>
                    setFields(fields.with(index, typedField(field, value)))
                  }
                />
                <div className='flex w-9 justify-end'>
                  {field.state === 'to-check' && (
                    <Button
                      size='icon'
                      variant='outline'
                      aria-label={`Confirm ${field.name}`}
                      onClick={() =>
                        setFields(fields.with(index, confirmedField(field)))
                      }
                    >
                      <CheckIcon />
                    </Button>
                  )}
                </div>
                <div className='col-start-2'>
                  <Badge variant={STATES[field.state].variant}>
                    {STATES[field.state].label}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <span aria-live='polite' className={cn(HINT, 'me-auto')}>
              {statusOf(open)}
            </span>
            {canConfirmAll && (
              <Button
                variant='ghost'
                onClick={() => setFields(fields.map(confirmedField))}
              >
                Confirm all
              </Button>
            )}
            <Button disabled={open > 0} onClick={() => setIsBooked(true)}>
              Book the table
            </Button>
          </div>
        </>
      )}
    </PanelCard>
  );
}

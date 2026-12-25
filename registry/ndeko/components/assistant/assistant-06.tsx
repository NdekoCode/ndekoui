'use client';

import { useState } from 'react';

import {
  FilterIcon,
  SearchIcon,
  UndoIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf, wordsOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/registry/ndeko/ui/table';

import { ENTER, HINT, PanelCard, WELL } from './_parts/panel';

const EXAMPLES = ['Unpaid over 200', 'Paid in Oslo', 'Largest first'];

type Invoice = {
  client: string;
  city: string;
  amount: number;
  isPaid: boolean;
};

const INVOICES: Invoice[] = [
  { client: 'Halden Prints', city: 'Oslo', amount: 420, isPaid: false },
  { client: 'Oak and Pine', city: 'Bergen', amount: 96, isPaid: false },
  { client: 'Studio Fjord', city: 'Oslo', amount: 310, isPaid: true },
  { client: 'Nordlys Paper', city: 'Tromso', amount: 184, isPaid: false },
  { client: 'Mill Street Cafe', city: 'Bergen', amount: 75, isPaid: true },
  { client: 'Lind Ceramics', city: 'Oslo', amount: 268, isPaid: false },
  { client: 'Berg Cycles', city: 'Tromso', amount: 540, isPaid: true },
  { client: 'Holm Gardens', city: 'Bergen', amount: 232, isPaid: false },
];

const CITIES = ['Oslo', 'Bergen', 'Tromso'];

const MONEY = new Intl.NumberFormat('en-US');

type Part = {
  kind: 'filter' | 'city' | 'order';
  label: string;
  passes: (invoice: Invoice) => boolean;
};

const PAID: Part = {
  kind: 'filter',
  label: 'Paid',
  passes: (invoice) => invoice.isPaid,
};

const UNPAID: Part = {
  kind: 'filter',
  label: 'Unpaid',
  passes: (invoice) => !invoice.isPaid,
};

const LARGEST_FIRST: Part = {
  kind: 'order',
  label: 'Largest first',
  passes: () => true,
};

function overPart(amount: number): Part {
  return {
    kind: 'filter',
    label: `Over $${amount}`,
    passes: (invoice) => invoice.amount > amount,
  };
}

function underPart(amount: number): Part {
  return {
    kind: 'filter',
    label: `Under $${amount}`,
    passes: (invoice) => invoice.amount < amount,
  };
}

function cityPart(city: string): Part {
  return {
    kind: 'city',
    label: `In ${city}`,
    passes: (invoice) => invoice.city === city,
  };
}

function numberAfter(words: string[], marks: string[]) {
  const mark = words.findIndex((word) => marks.includes(word));
  if (mark < 0) {
    return null;
  }
  const next = words.at(mark + 1) ?? '';
  const digits = next.replace(/^\$+/, '');
  if (!/^\d+$/.test(digits)) {
    return null;
  }
  return Number(digits);
}

function partsOf(question: string) {
  const words = wordsOf(question.toLowerCase());
  const parts: Part[] = [];

  function hasAny(wanted: string[]) {
    return wanted.some((word) => words.includes(word));
  }

  if (hasAny(['unpaid', 'open', 'late'])) {
    parts.push(UNPAID);
  } else if (hasAny(['paid'])) {
    parts.push(PAID);
  }
  const least = numberAfter(words, ['over', 'above']);
  if (least !== null) {
    parts.push(overPart(least));
  }
  const most = numberAfter(words, ['under', 'below']);
  if (most !== null) {
    parts.push(underPart(most));
  }
  const cities = CITIES.filter((city) => words.includes(city.toLowerCase()));
  parts.push(...cities.map(cityPart));
  if (hasAny(['largest', 'biggest'])) {
    parts.push(LARGEST_FIRST);
  }
  return parts;
}

function rowsOf(parts: Part[]) {
  const cities = parts.filter((part) => part.kind === 'city');
  const others = parts.filter((part) => part.kind !== 'city');
  const rows = INVOICES.filter((invoice) => {
    const passesOthers = others.every((part) => part.passes(invoice));
    const isInCity = cities.some((part) => part.passes(invoice));
    const passesCities = cities.length === 0 || isInCity;
    return passesOthers && passesCities;
  });
  if (parts.includes(LARGEST_FIRST)) {
    return rows.toSorted((left, right) => right.amount - left.amount);
  }
  return rows;
}

function summaryOf(rows: Invoice[]) {
  const invoices = countOf(rows.length, 'invoice');
  const total = rows.reduce((sum, invoice) => sum + invoice.amount, 0);
  return `${invoices}, $${MONEY.format(total)} in total`;
}

function StateBadge({ isPaid }: { isPaid: boolean }) {
  if (isPaid) {
    return <Badge variant='success'>Paid</Badge>;
  }
  return <Badge variant='warning'>Unpaid</Badge>;
}

export default function Assistant06() {
  const [draft, setDraft] = useState('');
  const [parts, setParts] = useState<Part[]>([]);
  const [past, setPast] = useState<Part[][]>([]);
  const [isLost, setIsLost] = useState(false);
  const rows = rowsOf(parts);
  const hasParts = parts.length > 0;

  function apply(next: Part[]) {
    setPast([...past, parts]);
    setParts(next);
    setIsLost(false);
  }

  function ask(question: string) {
    const next = partsOf(question);
    if (next.length === 0) {
      setIsLost(true);
      return;
    }
    apply(next);
    setDraft('');
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  function changeDraft(next: string) {
    setDraft(next);
    setIsLost(false);
  }

  function undo() {
    const before = past.at(-1);
    if (before) {
      setParts(before);
      setPast(past.slice(0, -1));
    }
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='Invoices'
      hint='Ask in your own words. The filter stays visible, so you can check it.'
      note='Fictional invoices.'
    >
      <form className='flex gap-2' onSubmit={submit}>
        <Input
          value={draft}
          aria-label='Ask the table'
          placeholder='Which ones are unpaid in Bergen?'
          onValueChange={changeDraft}
        />
        <Button type='submit'>
          <SearchIcon />
          Ask
        </Button>
      </form>
      {isLost && (
        <p role='status' className={cn(WELL, ENTER, 'px-3 py-2 text-[13px]')}>
          I did not find a filter in that. Try a city, paid or unpaid, or an
          amount like over 200.
        </p>
      )}
      <div className='flex min-h-8 flex-wrap items-center gap-1.5'>
        {hasParts && <FilterIcon className='text-muted-foreground size-3.5' />}
        {parts.map((part, index) => (
          <Badge key={part.label} className={cn('h-6 gap-1 pe-0.5', ENTER)}>
            {part.label}
            <Button
              size='icon-sm'
              variant='ghost'
              className='size-5 [&_svg]:size-3'
              aria-label={`Remove ${part.label}`}
              onClick={() => apply(parts.toSpliced(index, 1))}
            >
              <XIcon />
            </Button>
          </Badge>
        ))}
        {!hasParts &&
          EXAMPLES.map((example) => (
            <Button
              key={example}
              size='sm'
              variant='outline'
              onClick={() => ask(example)}
            >
              {example}
            </Button>
          ))}
        {past.length > 0 && (
          <Button size='sm' variant='ghost' className='ms-auto' onClick={undo}>
            <UndoIcon />
            Undo
          </Button>
        )}
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead className='max-sm:hidden'>City</TableHead>
            <TableHead>State</TableHead>
            <TableHead className='text-right'>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((invoice) => (
            <TableRow key={invoice.client}>
              <TableCell className='font-medium'>{invoice.client}</TableCell>
              <TableCell className='max-sm:hidden'>{invoice.city}</TableCell>
              <TableCell>
                <StateBadge isPaid={invoice.isPaid} />
              </TableCell>
              <TableCell className='text-right tabular-nums'>
                ${invoice.amount}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {rows.length === 0 && (
        <p className='text-muted-foreground py-6 text-center text-[13px]'>
          No invoice matches. Remove a filter or undo.
        </p>
      )}
      <p aria-live='polite' className={cn(HINT, 'tabular-nums')}>
        {summaryOf(rows)}
      </p>
    </PanelCard>
  );
}

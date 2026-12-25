'use client';

import { useState } from 'react';

import { PlusIcon, Trash2Icon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Input } from '@/registry/ndeko/ui/input';
import { Label } from '@/registry/ndeko/ui/label';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';

import { ENTER, PanelCard, WELL } from './_parts/panel';

const CODE =
  'p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words';

type Kind = 'text' | 'number' | 'yes or no';

const JSON_KINDS: Record<Kind, string> = {
  text: 'string',
  number: 'number',
  'yes or no': 'boolean',
};

const KINDS: Kind[] = ['text', 'number', 'yes or no'];

type FieldRow = {
  id: number;
  name: string;
  kind: Kind;
  isRequired: boolean;
};

const START_FIELDS: FieldRow[] = [
  { id: 0, name: 'supplier', kind: 'text', isRequired: true },
  { id: 1, name: 'total', kind: 'number', isRequired: true },
  { id: 2, name: 'is_paid', kind: 'yes or no', isRequired: false },
];

type Entry = {
  name: string;
  kind: Kind;
  value: string;
};

type ReplyName = 'first' | 'second' | 'third';

const REPLIES: Record<ReplyName, Entry[]> = {
  first: [
    { name: 'supplier', kind: 'text', value: '"Nordlys Paper"' },
    { name: 'total', kind: 'number', value: '184.5' },
    { name: 'is_paid', kind: 'yes or no', value: 'false' },
  ],
  second: [
    { name: 'supplier', kind: 'text', value: '"Oak and Pine"' },
    { name: 'total', kind: 'text', value: '"92 dollars"' },
    { name: 'is_paid', kind: 'yes or no', value: 'true' },
  ],
  third: [
    { name: 'total', kind: 'number', value: '40' },
    { name: 'is_paid', kind: 'yes or no', value: 'true' },
    { name: 'mood', kind: 'text', value: '"cheerful"' },
  ],
};

const REPLY_SEGMENTS: Segment<ReplyName>[] = [
  { value: 'first', label: 'Reply 1' },
  { value: 'second', label: 'Reply 2' },
  { value: 'third', label: 'Reply 3' },
];

type Finding = {
  key: string;
  name: string;
  message: string;
};

function nextIdOf(fields: FieldRow[]) {
  const ids = fields.map((field) => field.id);
  return Math.max(-1, ...ids) + 1;
}

function nameProblemOf(fields: FieldRow[], name: string) {
  if (name === '') {
    return 'Give the field a name';
  }
  const isPlain = /^[A-Za-z0-9_]+$/.test(name);
  if (!isPlain) {
    return 'Use letters, numbers and _';
  }
  const same = fields.filter((field) => field.name === name);
  if (same.length > 1) {
    return 'This name is already used';
  }
  return undefined;
}

function schemaOf(fields: FieldRow[]) {
  const properties = fields.map(
    (field) => `    "${field.name}": { "type": "${JSON_KINDS[field.kind]}" }`
  );
  const requiredFields = fields.filter((field) => field.isRequired);
  const required = requiredFields.map((field) => `"${field.name}"`);
  const lines = [
    '{',
    '  "type": "object",',
    '  "properties": {',
    properties.join(',\n'),
    '  },',
    `  "required": [${required.join(', ')}]`,
    '}',
  ];
  return lines.join('\n');
}

function replyTextOf(reply: Entry[]) {
  const lines = reply.map((entry) => `  "${entry.name}": ${entry.value}`);
  return `{\n${lines.join(',\n')}\n}`;
}

function fieldProblemOf(field: FieldRow, reply: Entry[]) {
  const entry = reply.find((candidate) => candidate.name === field.name);
  if (entry && entry.kind !== field.kind) {
    return `should be ${field.kind}, the reply has ${entry.kind}`;
  }
  if (!entry && field.isRequired) {
    return 'is required and missing';
  }
  return undefined;
}

function findingsOf(fields: FieldRow[], reply: Entry[]) {
  const findings: Finding[] = [];
  for (const field of fields) {
    const message = fieldProblemOf(field, reply);
    if (message) {
      findings.push({ key: `field-${field.id}`, name: field.name, message });
    }
  }
  for (const entry of reply) {
    const isKnown = fields.some((field) => field.name === entry.name);
    if (!isKnown) {
      findings.push({
        key: `entry-${entry.name}`,
        name: entry.name,
        message: 'is not in the schema',
      });
    }
  }
  return findings;
}

function verdictOf(count: number) {
  if (count === 0) {
    return <Badge variant='success'>Matches the schema</Badge>;
  }
  return <Badge variant='destructive'>{countOf(count, 'problem')}</Badge>;
}

type FieldLineProps = {
  field: FieldRow;
  problem?: string;
  onChange: (change: Partial<FieldRow>) => void;
  onRemove: () => void;
};

function FieldLine({ field, problem, onChange, onRemove }: FieldLineProps) {
  return (
    <div className={ENTER}>
      <div className='flex flex-wrap items-center gap-2'>
        <Input
          value={field.name}
          className='min-w-0 flex-[1_1_8rem] font-mono'
          aria-label='Field name'
          aria-invalid={problem !== undefined}
          onValueChange={(name) => onChange({ name })}
        />
        <Select
          value={field.kind}
          onValueChange={(kind) => onChange({ kind: kind ?? 'text' })}
        >
          <SelectTrigger aria-label='Kind of value' className='w-28'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {KINDS.map((kind) => (
              <SelectItem key={kind} value={kind}>
                {kind}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Label className='text-xs font-normal'>
          <Checkbox
            checked={field.isRequired}
            onCheckedChange={(isRequired) => onChange({ isRequired })}
          />
          Required
        </Label>
        <Button
          size='icon-sm'
          variant='ghost'
          aria-label={`Remove ${field.name}`}
          onClick={onRemove}
        >
          <Trash2Icon />
        </Button>
      </div>
      {problem && (
        <p className='text-destructive-ink pt-1 text-xs'>{problem}</p>
      )}
    </div>
  );
}

export default function AiStudio17() {
  const [fields, setFields] = useState(START_FIELDS);
  const [picked, setPicked] = useState<ReplyName>('second');
  const schema = schemaOf(fields);
  const reply = REPLIES[picked];
  const findings = findingsOf(fields, reply);

  function add() {
    const id = nextIdOf(fields);
    const blank: FieldRow = {
      id,
      name: `field_${id}`,
      kind: 'text',
      isRequired: false,
    };
    setFields([...fields, blank]);
  }

  return (
    <PanelCard
      className='max-w-4xl'
      title='Shape of the reply'
      hint='Describe the fields you expect, then check replies against them.'
      note='Simulated replies about fictional invoices.'
    >
      <div className='grid gap-5 md:grid-cols-2'>
        <div className='flex min-w-0 flex-col gap-3'>
          {fields.length === 0 && (
            <p className='text-muted-foreground py-6 text-center text-[13px]'>
              No field yet. Any reply without extra fields passes.
            </p>
          )}
          {fields.map((field, index) => (
            <FieldLine
              key={field.id}
              field={field}
              problem={nameProblemOf(fields, field.name)}
              onChange={(change) =>
                setFields(fields.with(index, { ...field, ...change }))
              }
              onRemove={() => setFields(fields.toSpliced(index, 1))}
            />
          ))}
          <Button variant='outline' className='self-start' onClick={add}>
            <PlusIcon />
            Add field
          </Button>
          <div className={cn(WELL, 'relative')}>
            <pre className={CODE}>{schema}</pre>
            <CopyButton
              text={schema}
              label='Copy the schema'
              className='absolute top-1.5 right-1.5'
            />
          </div>
        </div>
        <div className='flex min-w-0 flex-col gap-3'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <Segments
              value={picked}
              segments={REPLY_SEGMENTS}
              label='Reply to check'
              onValueChange={setPicked}
            />
            {verdictOf(findings.length)}
          </div>
          <pre className={cn(WELL, CODE)}>{replyTextOf(reply)}</pre>
          <ul aria-live='polite' className='flex flex-col gap-1.5'>
            {findings.map((finding) => (
              <li
                key={finding.key}
                className={cn(
                  ENTER,
                  'bg-destructive/10 rounded-lg px-3 py-2 text-[13px]'
                )}
              >
                <span className='font-mono text-xs font-medium'>
                  {finding.name}
                </span>{' '}
                {finding.message}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PanelCard>
  );
}

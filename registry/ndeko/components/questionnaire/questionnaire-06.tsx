'use client';

import { useId, useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import { PencilIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Input } from '@/registry/ndeko/ui/input';
import { Label } from '@/registry/ndeko/ui/label';
import { focusOn } from '@/registry/ndeko/ui/page-moves';
import { Spinner } from '@/registry/ndeko/ui/spinner';

import { CARD } from './_parts/looks';

type Entry = {
  question: string;
  answer: string;
  isNeeded: boolean;
};

const FIRST_ENTRIES: Entry[] = [
  { question: 'Name on the order', answer: 'Tove Lindahl', isNeeded: true },
  { question: 'Phone number', answer: '', isNeeded: true },
  {
    question: 'Which loaves, and how many',
    answer: '2 rye, 12 poppy rolls',
    isNeeded: true,
  },
  {
    question: 'Day of delivery',
    answer: 'Friday before nine',
    isNeeded: true,
  },
  { question: 'A word for the driver', answer: '', isNeeded: false },
];

const SEND_MS = 1100;

type Stage = 'review' | 'sending' | 'sent';

function isMissing(entry: Entry) {
  return entry.isNeeded && entry.answer === '';
}

function shownAnswerOf(entry: Entry) {
  if (isMissing(entry)) {
    return 'Missing';
  }
  if (entry.answer === '') {
    return 'Nothing written';
  }
  return entry.answer;
}

function answerClassOf(entry: Entry) {
  if (isMissing(entry)) {
    return 'text-destructive-ink';
  }
  if (entry.answer === '') {
    return 'text-muted-foreground';
  }
  return '';
}

function messageOf(stage: Stage, missingCount: number) {
  if (stage === 'sent') {
    return 'The order is in. We bake it on Thursday night.';
  }
  if (missingCount === 0) {
    return 'Everything is filled in';
  }
  return `${countOf(missingCount, 'answer')} still missing`;
}

type EntryFormProps = {
  entry: Entry;
  fieldId: string;
  onKeep: (answer: string) => void;
  onCancel: () => void;
};

function EntryForm({ entry, fieldId, onKeep, onCancel }: EntryFormProps) {
  const [draft, setDraft] = useState(entry.answer);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    onKeep(draft.trim());
  }

  function pressKey(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onCancel();
    }
  }

  return (
    <form
      className='flex flex-col gap-1.5 transition-opacity duration-200 starting:opacity-0'
      onSubmit={submit}
      onKeyDown={pressKey}
    >
      <Label htmlFor={fieldId}>{entry.question}</Label>
      <div className='flex gap-1.5'>
        <div className='min-w-0 flex-1'>
          <Input id={fieldId} value={draft} onValueChange={setDraft} />
        </div>
        <Button type='submit'>Keep</Button>
      </div>
    </form>
  );
}

type EntryViewProps = {
  entry: Entry;
  buttonId: string;
  canEdit: boolean;
  onEdit: () => void;
};

function EntryView({ entry, buttonId, canEdit, onEdit }: EntryViewProps) {
  return (
    <div className='flex items-center gap-3'>
      <div className='flex min-w-0 flex-1 flex-col'>
        <span className='text-muted-foreground text-xs'>{entry.question}</span>
        <span
          className={cn('text-[13px] wrap-break-word', answerClassOf(entry))}
        >
          {shownAnswerOf(entry)}
        </span>
      </div>
      {canEdit && (
        <Button
          id={buttonId}
          variant='ghost'
          size='icon-sm'
          aria-label={`Edit: ${entry.question}`}
          onClick={onEdit}
        >
          <PencilIcon />
        </Button>
      )}
    </div>
  );
}

export default function Questionnaire06() {
  const baseId = useId();
  const [entries, setEntries] = useState(FIRST_ENTRIES);
  const [editing, setEditing] = useState<number | null>(null);
  const [stage, setStage] = useState<Stage>('review');
  const [hasAgreed, setHasAgreed] = useState(false);
  const { schedule } = useTimeouts();
  const missingCount = entries.filter(isMissing).length;
  const isWhole = missingCount === 0 && editing === null;
  const canLeave = hasAgreed && stage === 'review';

  function fieldIdOf(index: number) {
    return `${baseId}-field-${index}`;
  }

  function buttonIdOf(index: number) {
    return `${baseId}-edit-${index}`;
  }

  function edit(index: number) {
    setEditing(index);
    focusOn(fieldIdOf(index));
  }

  function close(index: number) {
    setEditing(null);
    focusOn(buttonIdOf(index));
  }

  function keep(index: number, answer: string) {
    setEntries(entries.with(index, { ...entries[index], answer }));
    close(index);
  }

  function send() {
    setStage('sending');
    schedule(() => setStage('sent'), SEND_MS);
  }

  function startAgain() {
    setEntries(FIRST_ENTRIES);
    setStage('review');
    setHasAgreed(false);
  }

  return (
    <section aria-label='Check your answers' className={cn(CARD, 'max-w-md')}>
      <header className='hairline-b border-border p-4'>
        <h3 className='text-base font-semibold'>Check your answers</h3>
        <p role='status' className='text-muted-foreground text-[13px]'>
          {messageOf(stage, missingCount)}
        </p>
      </header>
      <div>
        {entries.map((entry, index) => (
          <div
            key={entry.question}
            className='hairline-b border-border flex min-h-15 flex-col justify-center px-4 py-2.5 last:border-b-0'
          >
            {editing === index && (
              <EntryForm
                entry={entry}
                fieldId={fieldIdOf(index)}
                onKeep={(answer) => keep(index, answer)}
                onCancel={() => close(index)}
              />
            )}
            {editing !== index && (
              <EntryView
                entry={entry}
                buttonId={buttonIdOf(index)}
                canEdit={stage === 'review'}
                onEdit={() => edit(index)}
              />
            )}
          </div>
        ))}
      </div>
      <footer className='hairline-t border-border flex flex-col gap-3 p-4'>
        {stage === 'sent' && (
          <Button variant='outline' className='w-full' onClick={startAgain}>
            New order
          </Button>
        )}
        {stage !== 'sent' && (
          <>
            <label className='flex cursor-pointer items-start gap-2.5 text-[13px] text-pretty'>
              <Checkbox
                className='mt-0.5'
                checked={hasAgreed}
                onCheckedChange={setHasAgreed}
              />
              Someone will be home to take the bread
            </label>
            <Button
              className='w-full'
              disabled={!(isWhole && canLeave)}
              onClick={send}
            >
              {stage === 'sending' && (
                <Spinner className='size-4' label='Sending' />
              )}
              Send the order
            </Button>
          </>
        )}
      </footer>
    </section>
  );
}

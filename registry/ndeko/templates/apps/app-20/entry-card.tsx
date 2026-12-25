'use client';

import { PencilIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field } from '@/registry/ndeko/ui/field';
import { RadioGroup, RadioGroupItem } from '@/registry/ndeko/ui/radio-group';
import { Segments } from '@/registry/ndeko/ui/segments';
import { Slider } from '@/registry/ndeko/ui/slider';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { MoodGlyph } from './glyphs';
import {
  dayIn,
  ENERGIES,
  MOODS,
  withCancel,
  withDraft,
  withSaved,
  type Day,
  type Energy,
  type JournalProps,
  type Mood,
} from './model';

const MOOD =
  'has-[:focus-visible]:ring-ring/25 relative flex min-w-0 cursor-pointer flex-col items-center gap-1 rounded-lg px-1 py-2 text-xs font-medium transition-colors duration-150 has-[:focus-visible]:ring-[3px] [&_svg]:size-5';

const ENERGY_SEGMENTS = ENERGIES.map((energy) => ({
  value: energy,
  label: energy,
}));

const SLEEP_LABELS = ['Hours of sleep'];

function moodLookOf(isPicked: boolean) {
  if (isPicked) {
    return 'bg-primary/10 text-primary-ink';
  }
  return 'bg-foreground/[0.03] text-muted-foreground hover:bg-foreground/[0.06]';
}

type MoodChoiceProps = {
  mood: Mood;
  isPicked: boolean;
};

function MoodChoice({ mood, isPicked }: MoodChoiceProps) {
  return (
    <label className={cn(MOOD, moodLookOf(isPicked))}>
      <MoodGlyph mood={mood} />
      {mood}
      <RadioGroupItem value={mood} aria-label={mood} className='sr-only' />
    </label>
  );
}

function keepKeys(event: React.KeyboardEvent) {
  event.stopPropagation();
}

function EntryForm({ journal, setJournal }: JournalProps) {
  const { draft, error } = journal;
  const hasSaved = dayIn(journal).mood !== null;

  function save(event: React.FormEvent) {
    event.preventDefault();
    setJournal(withSaved);
  }

  function changeMood(mood: Mood) {
    setJournal((current) => {
      const picked = withDraft(current, { mood });
      return { ...picked, error: null };
    });
  }

  function changeSleep(sleep: number | readonly number[]) {
    if (typeof sleep === 'number') {
      setJournal((current) => withDraft(current, { sleep }));
    }
  }

  function changeEnergy(energy: Energy) {
    setJournal((current) => withDraft(current, { energy }));
  }

  function changeNote(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const note = event.target.value;
    setJournal((current) => withDraft(current, { note }));
  }

  return (
    <form
      noValidate
      onSubmit={save}
      onKeyDown={keepKeys}
      className='mt-3 flex flex-col gap-5'
    >
      <Field invalid={error !== null} className='gap-0'>
        <RadioGroup
          value={draft.mood ?? ''}
          aria-label='How the day felt'
          onValueChange={changeMood}
          className='grid-cols-5 gap-1.5'
        >
          {MOODS.map((mood) => (
            <MoodChoice key={mood} mood={mood} isPicked={draft.mood === mood} />
          ))}
        </RadioGroup>
        <ErrorPresence error={error} />
      </Field>
      <div className='flex flex-col gap-3'>
        <div className='flex justify-between text-[13px]'>
          <span className='font-medium'>Sleep</span>
          <span className='tabular-nums'>{draft.sleep} hours</span>
        </div>
        <Slider
          value={draft.sleep}
          max={12}
          step={0.5}
          thumbLabels={SLEEP_LABELS}
          onValueChange={changeSleep}
        />
      </div>
      <div className='flex items-center justify-between gap-3'>
        <span className='text-[13px] font-medium'>Energy</span>
        <Segments
          label='Energy'
          value={draft.energy}
          segments={ENERGY_SEGMENTS}
          onValueChange={changeEnergy}
        />
      </div>
      <Textarea
        aria-label='A line about the day'
        placeholder='A line about the day'
        rows={3}
        value={draft.note}
        onChange={changeNote}
      />
      <div className='flex justify-end gap-2'>
        {hasSaved && (
          <Button variant='ghost' onClick={() => setJournal(withCancel)}>
            Cancel
          </Button>
        )}
        <Button type='submit'>Save entry</Button>
      </div>
    </form>
  );
}

type SavedEntryProps = {
  day: Day;
};

function SavedEntry({ day }: SavedEntryProps) {
  const { mood, sleep, energy, note } = day;

  return (
    <div className='mt-3 flex flex-col gap-4 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0'>
      {mood && (
        <div className='text-primary-ink flex items-center gap-2.5 [&_svg]:size-6'>
          <MoodGlyph mood={mood} />
          <p className='text-lg font-semibold'>{mood}</p>
        </div>
      )}
      <dl className='flex flex-col gap-2 text-[13px]'>
        <div className='flex justify-between'>
          <dt className='text-muted-foreground'>Sleep</dt>
          <dd className='tabular-nums'>{sleep} hours</dd>
        </div>
        <div className='flex justify-between'>
          <dt className='text-muted-foreground'>Energy</dt>
          <dd>{energy}</dd>
        </div>
      </dl>
      {note && (
        <p className='bg-foreground/[0.03] rounded-lg p-3 text-[13px] wrap-anywhere'>
          {note}
        </p>
      )}
    </div>
  );
}

export function EntryCard({ journal, setJournal }: JournalProps) {
  const { isEditing } = journal;

  function edit() {
    setJournal((current) => ({ ...current, isEditing: true }));
  }

  return (
    <section
      aria-label='Entry'
      className='bg-card hairline-ring ring-border min-w-0 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'
    >
      <div className='flex h-7 items-center justify-between gap-3'>
        <h2 className='text-sm font-medium'>How the day felt</h2>
        {!isEditing && (
          <Button variant='ghost' size='sm' onClick={edit}>
            <PencilIcon />
            Edit
          </Button>
        )}
      </div>
      {isEditing && <EntryForm journal={journal} setJournal={setJournal} />}
      {!isEditing && <SavedEntry day={dayIn(journal)} />}
    </section>
  );
}

'use client';

import { useId, useState } from 'react';

import { PlusIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { CONTROL_RECIPE } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import { Label } from '@/registry/ndeko/ui/label';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

type TagsInputProps = {
  label: string;
  value: string[];
  onValueChange: (value: string[]) => void;
  placeholder?: string;
  hint?: string;
  max?: number;
  suggestions?: string[];
  /** Returns the problem to show, or nothing when the tag is fine. `tags` holds the ones accepted so far. */
  validate?: (tag: string, tags: string[]) => string | null | undefined;
  disabled?: boolean;
  className?: string;
};

const BOX =
  'flex min-h-8 cursor-text flex-wrap items-center gap-1 px-1 py-1 focus-within:border-foreground/30 focus-within:ring-ring/25 dark:focus-within:border-foreground/25 focus-within:ring-[3px]';

const BOX_INVALID =
  'border-destructive/60 ring-destructive/20 dark:ring-destructive/40';

const BOX_DISABLED = 'pointer-events-none opacity-50';

const TAG =
  'bg-foreground/[0.06] text-foreground inline-flex h-6 max-w-full items-center gap-0.5 rounded-sm ps-2 pe-0.5 text-[13px] transition-[scale,opacity] duration-150 ease-(--ease-out-strong) starting:scale-95 starting:opacity-0 motion-reduce:transition-none';

const REMOVE =
  'text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:ring-ring/40 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors duration-150 outline-none focus-visible:ring-2';

const FIELD =
  'placeholder:text-muted-foreground/75 h-6 min-w-24 flex-1 bg-transparent px-1.5 text-base outline-none md:text-[13px]';

const SUGGESTION =
  'text-muted-foreground hairline-ring ring-border hover:bg-foreground/5 hover:text-foreground focus-visible:ring-ring/25 inline-flex h-6 cursor-pointer items-center gap-1 rounded-sm px-1.5 text-xs transition-[color,background-color,scale] duration-150 outline-none focus-visible:ring-[3px] active:scale-[0.97]';

const SHOWN_SUGGESTIONS = 5;

const NO_SUGGESTIONS: string[] = [];

function holds(tags: string[], tag: string) {
  const wanted = tag.toLowerCase();
  return tags.some((held) => held.toLowerCase() === wanted);
}

function problemOf(tags: string[], tag: string, max?: number) {
  if (holds(tags, tag)) {
    return `${tag} is already in the list.`;
  }
  const isFull = max !== undefined && tags.length >= max;
  if (isFull) {
    return `${max} is the most you can add. Remove one first.`;
  }
  return null;
}

function offersOf(suggestions: string[], tags: string[], draft: string) {
  const wanted = draft.trim().toLowerCase();
  const free = suggestions.filter((offer) => !holds(tags, offer));
  const matching = free.filter((offer) => offer.toLowerCase().includes(wanted));
  return matching.slice(0, SHOWN_SUGGESTIONS);
}

function stateOf(isInvalid: boolean, isDisabled: boolean) {
  if (isDisabled) {
    return BOX_DISABLED;
  }
  if (isInvalid) {
    return BOX_INVALID;
  }
  return '';
}

function TagsInput({
  label,
  value,
  onValueChange,
  placeholder,
  hint,
  max,
  suggestions = NO_SUGGESTIONS,
  validate,
  disabled = false,
  className,
}: TagsInputProps) {
  const fieldId = useId();
  const hintId = useId();
  const [draft, setDraft] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const offers = offersOf(suggestions, value, draft);
  const hasOffers = offers.length > 0;
  const isInvalid = problem !== null;
  const hasHint = !isInvalid && Boolean(hint);

  /** Adds every piece it can and returns the last refused one. */
  const addAll = (pieces: string[]) => {
    let tags = value;
    let refused: string | null = null;
    let nextProblem: string | null = null;
    for (const piece of pieces) {
      const tag = piece.trim();
      if (!tag) {
        continue;
      }
      const ownProblem = problemOf(tags, tag, max);
      nextProblem = ownProblem ?? validate?.(tag, tags) ?? null;
      if (nextProblem !== null) {
        refused = piece;
        continue;
      }
      tags = [...tags, tag];
      setAnnouncement(`${tag} added`);
    }
    setProblem(nextProblem);
    if (tags !== value) {
      onValueChange(tags);
    }
    return refused;
  };

  const remove = (index: number) => {
    setAnnouncement(`${value[index]} removed`);
    setProblem(null);
    onValueChange(value.filter((_, position) => position !== index));
  };

  const typeText = (event: React.ChangeEvent<HTMLInputElement>) => {
    const pieces = event.target.value.split(',');
    const rest = pieces.pop() ?? '';
    const refused = addAll(pieces);
    setDraft(refused ?? rest.trimStart());
  };

  const pressKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) {
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const refused = addAll([draft]);
      setDraft(refused ?? '');
      return;
    }
    const isErasing = event.key === 'Backspace' && draft === '';
    if (isErasing && value.length > 0) {
      remove(value.length - 1);
    }
  };

  const pressRemove = (event: React.MouseEvent, index: number) => {
    event.preventDefault();
    remove(index);
  };

  const pickOffer = (offer: string) => {
    const refused = addAll([offer]);
    if (refused === null) {
      setDraft('');
    }
  };

  return (
    <div
      data-slot='tags-input'
      className={cn('flex w-full flex-col gap-1.5', className)}
    >
      <Label htmlFor={fieldId}>{label}</Label>
      <label
        htmlFor={fieldId}
        className={cn(CONTROL_RECIPE, BOX, stateOf(isInvalid, disabled))}
      >
        {value.map((tag, index) => (
          <span key={tag} className={TAG}>
            <span className='truncate'>{tag}</span>
            <button
              type='button'
              disabled={disabled}
              aria-label={`Remove ${tag}`}
              className={REMOVE}
              onClick={(event) => pressRemove(event, index)}
            >
              <XIcon className='size-3' />
            </button>
          </span>
        ))}
        <input
          id={fieldId}
          type='text'
          autoComplete='off'
          disabled={disabled}
          placeholder={placeholder}
          value={draft}
          aria-label={label}
          aria-describedby={hintId}
          aria-invalid={isInvalid}
          className={FIELD}
          onChange={typeText}
          onKeyDown={pressKey}
        />
      </label>
      <div id={hintId}>
        {isInvalid && (
          <p role='alert' className='text-destructive-ink text-xs'>
            {problem}
          </p>
        )}
        {hasHint && <p className='text-muted-foreground text-xs'>{hint}</p>}
      </div>
      {hasOffers && (
        <div
          role='group'
          aria-label='Suggestions'
          className='flex flex-wrap gap-1'
        >
          {offers.map((offer) => (
            <button
              key={offer}
              type='button'
              disabled={disabled}
              className={SUGGESTION}
              onClick={() => pickOffer(offer)}
            >
              <PlusIcon className='size-3' />
              {offer}
            </button>
          ))}
        </div>
      )}
      <LiveRegion message={announcement} />
    </div>
  );
}

export { TagsInput, type TagsInputProps };

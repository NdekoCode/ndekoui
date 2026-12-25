'use client';

import { Command } from 'cmdk';
import { useEffect, useState } from 'react';

import {
  ArrowLeftIcon,
  FileTextIcon,
  MessageCircleIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@/registry/ndeko/ui/command';
import { Spinner } from '@/registry/ndeko/ui/spinner';
import { StreamedText } from '@/registry/ndeko/ui/streamed-text';

import { keepEnter } from './_parts/keep-enter';
import { FOOT, INNER, PALETTE } from './_parts/looks';

type Entry = {
  name: string;
  place: string;
};

const FLOUR: Entry = { name: 'How we store flour', place: 'Kitchen guide' };

const OVENS: Entry = { name: 'Cleaning the ovens', place: 'Kitchen guide' };

const HOLIDAYS: Entry = { name: 'Holiday requests', place: 'Team handbook' };

const DELIVERIES: Entry = { name: 'Late deliveries', place: 'Van handbook' };

const REFUNDS: Entry = {
  name: 'Refunds at the counter',
  place: 'Shop handbook',
};

const ALLERGENS: Entry = {
  name: 'Allergens in our bread',
  place: 'Kitchen guide',
};

const ENTRIES = [FLOUR, OVENS, HOLIDAYS, DELIVERIES, REFUNDS, ALLERGENS];

const ANSWERS = [
  {
    words: ['flour', 'store', 'keep'],
    text: 'Flour stays in the dry room, on the second shelf or higher, and the oldest bag is used first. An open bag goes in a closed bin within the day.',
    source: FLOUR,
  },
  {
    words: ['holiday', 'days', 'off', 'vacation'],
    text: 'Ask at least three weeks ahead with the holiday form. Two bakers from the same shift cannot be away together in December.',
    source: HOLIDAYS,
  },
  {
    words: ['refund', 'money', 'return'],
    text: 'Bread bought the same day is refunded at the counter without a receipt. For cakes, keep the box and write the reason on the slip.',
    source: REFUNDS,
  },
  {
    words: ['allergen', 'nut', 'gluten', 'sesame'],
    text: 'Every loaf contains gluten. The spelt loaf and the almond biscuits also touch nuts and sesame, and the list hangs beside the till.',
    source: ALLERGENS,
  },
];

const SAMPLES = [
  'How many holidays can I take together?',
  'Where do we keep the flour?',
  'Can a cake be refunded?',
];

const NO_ANSWER =
  'The handbooks do not say anything about that. Try other words, or ask Ines at the counter.';

const THINKING_MS = 900;

const WORD_MS = 45;

function answerOf(question: string) {
  const asked = question.toLowerCase();
  return ANSWERS.find(({ words }) =>
    words.some((word) => asked.includes(word))
  );
}

function entriesFor(query: string) {
  const wanted = query.trim().toLowerCase();
  return ENTRIES.filter(({ name }) => name.toLowerCase().includes(wanted));
}

function messageOf(opened: Entry | null) {
  if (opened) {
    return `${opened.name} is open`;
  }
  return 'Answers come from the four handbooks only';
}

type AnswerProps = {
  question: string;
  onOpen: (entry: Entry) => void;
};

function Answer({ question, onOpen }: AnswerProps) {
  const [isThinking, setIsThinking] = useState(true);
  const answer = answerOf(question);

  useEffect(() => {
    const timer = setTimeout(() => setIsThinking(false), THINKING_MS);
    return () => clearTimeout(timer);
  }, []);

  if (isThinking) {
    return (
      <p className='text-muted-foreground flex items-center gap-2 text-[13px]'>
        <Spinner className='size-4' label='Reading' />
        Reading the handbooks
      </p>
    );
  }

  return (
    <>
      <div className='text-[13px] leading-relaxed text-pretty'>
        <StreamedText
          text={answer?.text ?? NO_ANSWER}
          isStreaming
          isActive
          wordMs={WORD_MS}
        />
      </div>
      {answer && (
        <button
          type='button'
          className='bg-foreground/[0.04] hover:bg-foreground/[0.07] focus-visible:ring-ring/40 mt-auto flex w-fit max-w-full cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs transition-colors duration-150 outline-none focus-visible:ring-[3px] [&_svg]:size-3.5'
          onKeyDown={keepEnter}
          onClick={() => onOpen(answer.source)}
        >
          <FileTextIcon />
          <span className='truncate font-medium'>{answer.source.name}</span>
          <span className='text-muted-foreground shrink-0'>
            {answer.source.place}
          </span>
        </button>
      )}
    </>
  );
}

export default function CommandPalette05() {
  const [query, setQuery] = useState('');
  const [asked, setAsked] = useState<string | null>(null);
  const [opened, setOpened] = useState<Entry | null>(null);
  const hasQuery = query.trim() !== '';

  function typeText(text: string) {
    setQuery(text);
    setAsked(null);
  }

  function ask(question: string) {
    setQuery(question);
    setAsked(question);
    setOpened(null);
  }

  function pressKey(event: React.KeyboardEvent) {
    const isLeaving = event.key === 'Escape' && asked !== null;
    if (isLeaving) {
      event.stopPropagation();
      setAsked(null);
    }
  }

  return (
    <section aria-label='Handbooks' className='w-full max-w-lg'>
      <div className={PALETTE} onKeyDown={pressKey}>
        <Command label='Search or ask' shouldFilter={false} className={INNER}>
          <CommandInput
            placeholder='Search the handbooks or ask a question'
            aria-label='Search or ask'
            value={query}
            onValueChange={typeText}
          />
          {asked !== null && (
            <div
              className='flex min-h-64 flex-col gap-3 p-4 transition-opacity duration-200 starting:opacity-0'
              aria-live='polite'
            >
              <div className='flex items-start gap-2'>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  className='-mt-1 -ml-1.5'
                  aria-label='Back to the results'
                  onKeyDown={keepEnter}
                  onClick={() => setAsked(null)}
                >
                  <ArrowLeftIcon />
                </Button>
                <h3 className='text-sm font-medium text-balance'>{asked}</h3>
              </div>
              <Answer question={asked} onOpen={setOpened} />
            </div>
          )}
          {asked === null && (
            <CommandList className='h-64 max-h-none'>
              {hasQuery && (
                <CommandGroup heading='Ask'>
                  <CommandItem
                    value='ask the handbooks'
                    onSelect={() => ask(query)}
                  >
                    <MessageCircleIcon />
                    <span className='min-w-0 flex-1 truncate'>{query}</span>
                    <CommandShortcut>Enter</CommandShortcut>
                  </CommandItem>
                </CommandGroup>
              )}
              {!hasQuery && (
                <CommandGroup heading='People often ask'>
                  {SAMPLES.map((sample) => (
                    <CommandItem
                      key={sample}
                      value={sample}
                      onSelect={() => ask(sample)}
                    >
                      <MessageCircleIcon />
                      <span className='truncate'>{sample}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              <CommandGroup heading='Pages'>
                {entriesFor(query).map((entry) => (
                  <CommandItem
                    key={entry.name}
                    value={entry.name}
                    onSelect={() => setOpened(entry)}
                  >
                    <FileTextIcon />
                    <span className='flex-1 truncate'>{entry.name}</span>
                    <span className='text-muted-foreground text-xs'>
                      {entry.place}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          )}
          <div className={FOOT}>
            <p role='status' className='truncate'>
              {messageOf(opened)}
            </p>
          </div>
        </Command>
      </div>
    </section>
  );
}

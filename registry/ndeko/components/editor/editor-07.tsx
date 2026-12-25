'use client';

import { useId, useState } from 'react';

import {
  ExternalLinkIcon,
  LinkIcon,
  UnlinkIcon,
} from '@/registry/ndeko/lib/icons';
import { MENU_ITEM } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Input } from '@/registry/ndeko/ui/input';
import { Kbd } from '@/registry/ndeko/ui/kbd';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

import { steppedIndex } from './_parts/steps';
import { CARD, LAYER } from './_parts/surface';
import { type TextRange } from './_parts/text-edit';
import { usePlacedRange } from './_parts/use-placed-range';

const MENTION =
  'bg-primary/10 text-primary-ink hover:bg-primary/15 focus-visible:ring-ring/30 inline cursor-pointer rounded-[4px] px-1 font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const LINK =
  'text-primary-ink decoration-primary/30 hover:decoration-primary focus-visible:ring-ring/30 inline cursor-pointer rounded-[3px] text-start underline underline-offset-4 outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const FIELD =
  'field-sizing-content block max-h-40 min-h-10 w-full resize-none bg-transparent px-3 py-2.5 text-base leading-6 outline-none placeholder:text-muted-foreground md:text-sm';

type Person = {
  name: string;
  role: string;
  status: string;
};

const PEOPLE: readonly Person[] = [
  { name: 'Ilan Brandt', role: 'Workshops', status: 'Away until Monday' },
  { name: 'Mira Solberg', role: 'Coordination', status: 'Available' },
  { name: 'Noor Haddad', role: 'Research', status: 'In a call' },
  { name: 'Oskar Lindqvist', role: 'Print and signs', status: 'Available' },
  { name: 'Tomasa Reyes', role: 'Kitchen', status: 'Available' },
];

type TextPiece = { kind: 'text'; text: string };

type MentionPiece = { kind: 'mention'; name: string };

type LinkPiece = { kind: 'link'; label: string; address: string };

type Piece = TextPiece | MentionPiece | LinkPiece;

type Paragraph = readonly Piece[];

const FIRST_PARAGRAPHS: readonly Paragraph[] = [
  [
    { kind: 'text', text: 'The signs are ready to print. ' },
    { kind: 'mention', name: 'Oskar Lindqvist' },
    {
      kind: 'text',
      text: ' kept the colors of last year, the file is in the ',
    },
    {
      kind: 'link',
      label: 'shared folder',
      address: 'files.example/signs-2027',
    },
    { kind: 'text', text: '. ' },
    { kind: 'mention', name: 'Noor Haddad' },
    { kind: 'text', text: ' will read the French version before Friday.' },
  ],
];

const NAMES = PEOPLE.map((person) => person.name).join('|');

const MENTION_OR_ADDRESS = new RegExp(`@(?:${NAMES})|https?://\\S+`, 'g');

const PROTOCOL = /^https?:\/\//;

const HAS_SPACE = /\s/;

function bareAddressOf(address: string) {
  return address.trim().replace(PROTOCOL, '');
}

function pieceOf(match: string): Piece {
  if (match.startsWith('@')) {
    return { kind: 'mention', name: match.slice(1) };
  }
  const address = bareAddressOf(match);
  return { kind: 'link', label: address, address };
}

function isFilled(piece: Piece) {
  return piece.kind !== 'text' || piece.text !== '';
}

function piecesOf(text: string): Paragraph {
  const pieces: Piece[] = [];
  let position = 0;
  for (const match of text.matchAll(MENTION_OR_ADDRESS)) {
    const [found] = match;
    pieces.push({ kind: 'text', text: text.slice(position, match.index) });
    pieces.push(pieceOf(found));
    position = match.index + found.length;
  }
  pieces.push({ kind: 'text', text: text.slice(position) });
  return pieces.filter(isFilled);
}

type Query = {
  start: number;
  text: string;
};

function queryBefore(text: string, caret: number): Query | null {
  const before = text.slice(0, caret);
  const start = before.lastIndexOf('@');
  if (start === -1) {
    return null;
  }
  const previous = before.slice(0, start).at(-1) ?? ' ';
  const query = before.slice(start + 1);
  const startsWord = HAS_SPACE.test(previous);
  const isOneWord = !HAS_SPACE.test(query);
  if (startsWord && isOneWord) {
    return { start, text: query.toLowerCase() };
  }
  return null;
}

function peopleFor(query: Query | null) {
  if (!query) {
    return [];
  }
  return PEOPLE.filter(({ name }) => name.toLowerCase().includes(query.text));
}

function personNamed(name: string) {
  return PEOPLE.find((person) => person.name === name);
}

function Mention({ name }: { name: string }) {
  const person = personNamed(name);
  return (
    <Popover>
      <PopoverTrigger className={MENTION}>@{name}</PopoverTrigger>
      <PopoverContent className='flex w-60 items-center gap-3 p-3'>
        <Avatar seed={name} className='size-10' />
        <div className='flex min-w-0 flex-col'>
          <span className='truncate text-sm font-medium'>{name}</span>
          <span className='text-muted-foreground truncate text-xs'>
            {person?.role}
          </span>
          <span className='text-muted-foreground truncate text-xs'>
            {person?.status}
          </span>
        </div>
      </PopoverContent>
    </Popover>
  );
}

type EditableLinkProps = {
  link: LinkPiece;
  onChange: (piece: Piece) => void;
};

function EditableLink({ link, onChange }: EditableLinkProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [label, setLabel] = useState(link.label);
  const [address, setAddress] = useState(link.address);
  const isIncomplete = label.trim() === '' || !address.includes('.');

  function changeOpen(nextOpen: boolean) {
    setLabel(link.label);
    setAddress(link.address);
    setIsOpen(nextOpen);
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    setIsOpen(false);
    onChange({
      kind: 'link',
      label: label.trim(),
      address: bareAddressOf(address),
    });
  }

  return (
    <Popover open={isOpen} onOpenChange={changeOpen}>
      <PopoverTrigger className={LINK}>{link.label}</PopoverTrigger>
      <PopoverContent className='flex w-72 flex-col gap-3 p-3'>
        <div className='flex items-center gap-1.5'>
          <LinkIcon className='text-muted-foreground size-3.5 shrink-0' />
          <span className='min-w-0 flex-1 truncate text-xs'>
            {link.address}
          </span>
          <CopyButton
            text={`https://${link.address}`}
            label='Copy the address'
          />
          <Button
            variant='ghost'
            size='icon-sm'
            className='text-muted-foreground size-6'
            aria-label='Remove the link'
            onClick={() => onChange({ kind: 'text', text: link.label })}
          >
            <UnlinkIcon className='size-3.5' />
          </Button>
        </div>
        <form onSubmit={save} className='flex flex-col gap-2'>
          <Input
            aria-label='Text of the link'
            value={label}
            onValueChange={setLabel}
          />
          <Input
            aria-label='Address'
            value={address}
            onValueChange={setAddress}
          />
          <Button type='submit' size='sm' disabled={isIncomplete}>
            Save the link
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

type PieceViewProps = {
  piece: Piece;
  onChange: (piece: Piece) => void;
};

function PieceView({ piece, onChange }: PieceViewProps) {
  switch (piece.kind) {
    case 'text':
      return <span>{piece.text}</span>;
    case 'mention':
      return <Mention name={piece.name} />;
    case 'link':
      return <EditableLink link={piece} onChange={onChange} />;
  }
}

export default function Editor07() {
  const [paragraphs, setParagraphs] = useState(FIRST_PARAGRAPHS);
  const [draft, setDraft] = useState('');
  const [caret, setCaret] = useState(0);
  const [index, setIndex] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);
  const [range, setRange] = useState<TextRange | null>(null);
  const field = usePlacedRange(range);
  const listId = useId();
  const query = queryBefore(draft, caret);
  const isSearching = query !== null && !isDismissed;
  const people = peopleFor(query);
  const lastIndex = Math.max(people.length - 1, 0);
  const current = Math.min(index, lastIndex);
  const isListed = isSearching && people.length > 0;
  const cannotAdd = draft.trim() === '';

  function readCaret(event: React.SyntheticEvent<HTMLTextAreaElement>) {
    setCaret(event.currentTarget.selectionStart);
  }

  function pick(person: Person) {
    if (!query) {
      return;
    }
    const head = draft.slice(0, query.start);
    const tail = draft.slice(caret);
    const mention = `@${person.name} `;
    const nextCaret = query.start + mention.length;
    setDraft(`${head}${mention}${tail}`);
    setCaret(nextCaret);
    setIndex(0);
    setRange({ start: nextCaret, end: nextCaret });
  }

  function add() {
    setDraft('');
    setCaret(0);
    if (!cannotAdd) {
      setParagraphs([...paragraphs, piecesOf(draft.trim())]);
    }
  }

  function changePiece(row: number, position: number, piece: Piece) {
    const paragraph = paragraphs[row].with(position, piece);
    setParagraphs(paragraphs.with(row, paragraph));
  }

  function pressListKey(event: React.KeyboardEvent) {
    switch (event.key) {
      case 'ArrowDown':
        setIndex(steppedIndex(current, people.length, true));
        break;
      case 'ArrowUp':
        setIndex(steppedIndex(current, people.length, false));
        break;
      case 'Escape':
        setIsDismissed(true);
        break;
      case 'Enter':
      case 'Tab':
        pick(people[current]);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  function pressKey(event: React.KeyboardEvent) {
    if (isListed) {
      pressListKey(event);
      return;
    }
    const isSend = event.key === 'Enter' && !event.shiftKey;
    if (isSend) {
      event.preventDefault();
      add();
    }
  }

  return (
    <section
      aria-label='Mentions and links'
      className={cn(CARD, 'flex w-full max-w-lg flex-col gap-5 p-5')}
    >
      <div className='flex flex-col gap-3'>
        {paragraphs.map((pieces, row) => (
          <p key={row} className='text-sm leading-7 break-words'>
            {pieces.map((piece, position) => (
              <PieceView
                key={position}
                piece={piece}
                onChange={(next) => changePiece(row, position, next)}
              />
            ))}
          </p>
        ))}
      </div>
      <form
        className='bg-card hairline-ring ring-foreground/12 focus-within:ring-ring/25 relative flex flex-col rounded-lg transition-shadow duration-150 focus-within:ring-[3px]'
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        {isSearching && (
          <div
            className={cn(
              LAYER,
              'bottom-full left-0 mb-2 w-64 max-w-full origin-bottom-left'
            )}
          >
            {!isListed && (
              <p className='text-muted-foreground px-2 py-2.5 text-[13px]'>
                Nobody has this name.
              </p>
            )}
            <div id={listId} role='listbox' aria-label='People'>
              {people.map((person, position) => {
                const isCurrent = position === current;
                return (
                  <div
                    key={person.name}
                    role='option'
                    aria-selected={isCurrent}
                    className={MENU_ITEM}
                    data-highlighted={isCurrent || undefined}
                    onMouseEnter={() => setIndex(position)}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      pick(person);
                    }}
                  >
                    <Avatar seed={person.name} className='size-5' />
                    <span className='min-w-0 flex-1 truncate'>
                      {person.name}
                    </span>
                    <span className='text-muted-foreground truncate text-xs'>
                      {person.role}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <textarea
          ref={field}
          className={FIELD}
          rows={1}
          role='combobox'
          aria-label='Add a paragraph'
          aria-expanded={isListed}
          aria-controls={listId}
          placeholder='Write, mention with @, or paste an address'
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setIsDismissed(false);
            readCaret(event);
          }}
          onClick={readCaret}
          onKeyUp={readCaret}
          onKeyDown={pressKey}
        />
        <div className='flex items-center gap-1.5 p-2 pl-3'>
          <span className='text-muted-foreground flex items-center gap-1.5 text-xs max-sm:hidden'>
            <Kbd>@</Kbd>
            mentions someone,
            <ExternalLinkIcon className='size-3.5' />
            an address becomes a link
          </span>
          <Button
            type='submit'
            size='sm'
            className='ml-auto'
            disabled={cannotAdd}
          >
            Add
          </Button>
        </div>
      </form>
    </section>
  );
}

'use client';

import { useState } from 'react';

import { SmileIcon } from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

import { nameOf, withoutTone } from './_parts/emojis';
import {
  EmojiPicker,
  usePickerMemory,
  type PickerMemory,
} from './_parts/picker';

const YOU = 'You';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-lg flex-col gap-1 rounded-xl p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const MESSAGE =
  'group/message hover:bg-foreground/[0.025] relative flex gap-3 rounded-lg p-2 transition-colors duration-150';

const TOOLS =
  'text-muted-foreground hover:text-foreground surface-raised focus-visible:ring-ring/40 absolute -top-2 right-2 flex size-7 cursor-pointer items-center justify-center rounded-full opacity-0 outline-none transition-opacity duration-150 group-focus-within/message:opacity-100 group-hover/message:opacity-100 focus-visible:ring-[3px] data-popup-open:opacity-100 pointer-coarse:opacity-100 [&_svg]:size-4';

const CHIP =
  'bg-foreground/[0.05] hover:bg-foreground/[0.08] focus-visible:ring-ring/40 aria-pressed:bg-primary/12 aria-pressed:text-primary-ink flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2 text-xs tabular-nums outline-none transition-[background-color,color,opacity,scale] duration-200 ease-(--ease-out-strong) focus-visible:ring-[3px] active:scale-95 starting:scale-80 starting:opacity-0 motion-reduce:transition-colors';

const WHO =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/40 h-7 cursor-pointer rounded-md px-1.5 text-xs outline-none transition-colors duration-150 focus-visible:ring-[3px]';

type Reaction = {
  glyph: string;
  people: readonly string[];
};

type Message = {
  author: string;
  time: string;
  text: string;
  reactions: readonly Reaction[];
};

const FIRST_MESSAGES: readonly Message[] = [
  {
    author: 'Ines Varga',
    time: '09:12',
    text: 'The new crates fit the van in one row. We can load twelve orders instead of eight.',
    reactions: [
      { glyph: '🎉', people: ['Milo Brandt', 'Suri Okafor', 'Tove Lindahl'] },
      { glyph: '👀', people: ['Suri Okafor'] },
    ],
  },
  {
    author: 'Milo Brandt',
    time: '09:15',
    text: 'I will take the first run to the coast on Thursday.',
    reactions: [{ glyph: '👍', people: ['Ines Varga'] }],
  },
  {
    author: 'Suri Okafor',
    time: '09:21',
    text: 'Can someone check the straps before then?',
    reactions: [],
  },
];

function withYouToggled(reaction: Reaction): Reaction {
  if (reaction.people.includes(YOU)) {
    const people = reaction.people.filter((person) => person !== YOU);
    return { ...reaction, people };
  }
  return { ...reaction, people: [...reaction.people, YOU] };
}

function toggledReactions(
  reactions: readonly Reaction[],
  glyph: string
): readonly Reaction[] {
  const base = withoutTone(glyph);
  const known = reactions.find(
    (reaction) => withoutTone(reaction.glyph) === base
  );
  if (!known) {
    return [...reactions, { glyph, people: [YOU] }];
  }
  const next = reactions.map((reaction) => {
    if (reaction !== known) {
      return reaction;
    }
    return withYouToggled(reaction);
  });
  return next.filter((reaction) => reaction.people.length > 0);
}

function chipLabelOf(reaction: Reaction) {
  const name = nameOf(reaction.glyph);
  const people = reaction.people.join(', ');
  return `${name}: ${people}`;
}

function glyphsByPerson(reactions: readonly Reaction[]) {
  const glyphs = new Map<string, string>();
  for (const reaction of reactions) {
    for (const person of reaction.people) {
      const known = glyphs.get(person) ?? '';
      glyphs.set(person, `${known}${reaction.glyph}`);
    }
  }
  return [...glyphs];
}

type AddReactionProps = {
  memory: PickerMemory;
  author: string;
  onPick: (glyph: string) => void;
};

function AddReaction({ memory, author, onPick }: AddReactionProps) {
  const [isOpen, setIsOpen] = useState(false);

  function pick(glyph: string) {
    setIsOpen(false);
    onPick(glyph);
  }

  return (
    <Popover open={isOpen} onOpenChange={(open) => setIsOpen(open)}>
      <PopoverTrigger className={TOOLS} aria-label={`React to ${author}`}>
        <SmileIcon />
      </PopoverTrigger>
      <PopoverContent
        side='top'
        align='end'
        className='w-auto max-w-none overflow-hidden p-0'
      >
        <EmojiPicker memory={memory} onPick={pick} />
      </PopoverContent>
    </Popover>
  );
}

function WhoReacted({ reactions }: { reactions: readonly Reaction[] }) {
  return (
    <Popover>
      <PopoverTrigger className={WHO}>Who reacted</PopoverTrigger>
      <PopoverContent side='top' align='start' className='w-56 p-2'>
        <ul aria-label='People who reacted' className='flex flex-col'>
          {glyphsByPerson(reactions).map(([name, glyphs]) => (
            <li
              key={name}
              className='flex h-8 items-center gap-2 px-1 text-[13px]'
            >
              <Avatar seed={name} className='size-5' />
              <span className='min-w-0 flex-1 truncate'>{name}</span>
              <span className='text-base leading-none'>{glyphs}</span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

type MessageRowProps = {
  message: Message;
  memory: PickerMemory;
  onReact: (glyph: string) => void;
};

function MessageRow({ message, memory, onReact }: MessageRowProps) {
  const { author, time, text, reactions } = message;
  return (
    <li className={MESSAGE}>
      <Avatar seed={author} className='mt-0.5 size-8 shrink-0' />
      <div className='flex min-w-0 flex-1 flex-col gap-1.5'>
        <p className='flex items-baseline gap-2'>
          <span className='truncate text-[13px] font-medium'>{author}</span>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {time}
          </span>
        </p>
        <p className='text-[13px] text-pretty'>{text}</p>
        {reactions.length > 0 && (
          <div className='flex flex-wrap items-center gap-1'>
            {reactions.map((reaction) => (
              <button
                key={reaction.glyph}
                type='button'
                aria-pressed={reaction.people.includes(YOU)}
                aria-label={chipLabelOf(reaction)}
                title={chipLabelOf(reaction)}
                className={CHIP}
                onClick={() => onReact(reaction.glyph)}
              >
                <span className='text-base leading-none'>{reaction.glyph}</span>
                {reaction.people.length}
              </button>
            ))}
            <WhoReacted reactions={reactions} />
          </div>
        )}
      </div>
      <AddReaction memory={memory} author={author} onPick={onReact} />
    </li>
  );
}

export default function EmojiPicker03() {
  const memory = usePickerMemory();
  const [messages, setMessages] = useState(FIRST_MESSAGES);

  function react(target: Message, glyph: string) {
    const next = messages.map((message) => {
      if (message !== target) {
        return message;
      }
      const reactions = toggledReactions(message.reactions, glyph);
      return { ...message, reactions };
    });
    setMessages(next);
  }

  return (
    <ul aria-label='Messages' className={CARD}>
      {messages.map((message) => (
        <MessageRow
          key={message.time}
          message={message}
          memory={memory}
          onReact={(glyph) => react(message, glyph)}
        />
      ))}
    </ul>
  );
}

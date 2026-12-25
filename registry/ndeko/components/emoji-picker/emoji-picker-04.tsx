'use client';

import { useState } from 'react';

import {
  BookOpenIcon,
  BoxIcon,
  CalendarIcon,
  ChartBarIcon,
  CompassIcon,
  FileTextIcon,
  FlipHorizontalIcon,
  HeartIcon,
  LeafIcon,
  LightbulbIcon,
  MapPinIcon,
  MusicIcon,
  PackageIcon,
  RocketIcon,
  ShieldIcon,
  ShuffleIcon,
  StarIcon,
  StoreIcon,
  TargetIcon,
  Trash2Icon,
  TruckIcon,
  UsersIcon,
  WalletIcon,
  ZapIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { ALL_EMOJIS } from './_parts/emojis';
import { EmojiPicker, usePickerMemory } from './_parts/picker';

const ICONS = [
  { label: 'Page', Icon: FileTextIcon },
  { label: 'Book', Icon: BookOpenIcon },
  { label: 'Calendar', Icon: CalendarIcon },
  { label: 'Chart', Icon: ChartBarIcon },
  { label: 'Compass', Icon: CompassIcon },
  { label: 'Box', Icon: BoxIcon },
  { label: 'Package', Icon: PackageIcon },
  { label: 'Truck', Icon: TruckIcon },
  { label: 'Store', Icon: StoreIcon },
  { label: 'Wallet', Icon: WalletIcon },
  { label: 'Users', Icon: UsersIcon },
  { label: 'Target', Icon: TargetIcon },
  { label: 'Rocket', Icon: RocketIcon },
  { label: 'Idea', Icon: LightbulbIcon },
  { label: 'Leaf', Icon: LeafIcon },
  { label: 'Heart', Icon: HeartIcon },
  { label: 'Star', Icon: StarIcon },
  { label: 'Energy', Icon: ZapIcon },
  { label: 'Shield', Icon: ShieldIcon },
  { label: 'Place', Icon: MapPinIcon },
  { label: 'Music', Icon: MusicIcon },
  { label: 'Mirror', Icon: FlipHorizontalIcon },
  { label: 'Mix', Icon: ShuffleIcon },
];

const INKS = [
  { label: 'Plain', color: 'var(--foreground)' },
  { label: 'First', color: 'var(--series-1)' },
  { label: 'Second', color: 'var(--series-2)' },
  { label: 'Third', color: 'var(--series-3)' },
  { label: 'Fourth', color: 'var(--series-4)' },
  { label: 'Fifth', color: 'var(--series-5)' },
];

const RANDOM_STEP = 37;

const PAGE =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-lg flex-col gap-4 rounded-xl p-6 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const FACE =
  'hover:bg-foreground/5 focus-visible:ring-ring/40 data-popup-open:bg-foreground/5 -ml-2 flex size-16 cursor-pointer items-center justify-center rounded-xl outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const GLYPH =
  'flex items-center justify-center text-5xl leading-none transition-[opacity,scale] duration-200 ease-(--ease-out-strong) starting:scale-75 starting:opacity-0 [&_svg]:size-11';

const ICON_CELL =
  'hover:bg-foreground/[0.06] focus-visible:ring-ring/40 aria-pressed:bg-foreground/[0.08] flex aspect-square cursor-pointer items-center justify-center rounded-md outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-5';

const INK =
  'focus-visible:ring-ring/40 aria-checked:ring-foreground/60 flex size-6 cursor-pointer items-center justify-center rounded-full ring-2 ring-transparent outline-none transition-shadow duration-150 focus-visible:ring-[3px]';

type Kind = 'emoji' | 'icon';

const KINDS: readonly Segment<Kind>[] = [
  { value: 'emoji', label: 'Emoji' },
  { value: 'icon', label: 'Icons' },
];

type Face =
  | { kind: 'none' }
  | { kind: 'emoji'; glyph: string }
  | { kind: 'icon'; index: number };

const NO_FACE: Face = { kind: 'none' };

function randomFaceOf(kind: Kind, step: number): Face {
  const distance = step * RANDOM_STEP;
  if (kind === 'icon') {
    return { kind: 'icon', index: distance % ICONS.length };
  }
  const { glyph } = ALL_EMOJIS[distance % ALL_EMOJIS.length];
  return { kind: 'emoji', glyph };
}

function triggerLabelOf(face: Face) {
  if (face.kind === 'none') {
    return 'Add an icon to the page';
  }
  return 'Change the icon of the page';
}

function FaceGlyph({ face, color }: { face: Face; color: string }) {
  if (face.kind === 'none') {
    return (
      <span className={cn(GLYPH, 'text-muted-foreground/50')}>
        <FileTextIcon />
      </span>
    );
  }
  if (face.kind === 'emoji') {
    return (
      <span key={face.glyph} className={GLYPH}>
        {face.glyph}
      </span>
    );
  }
  const { label, Icon } = ICONS[face.index];
  return (
    <span key={label} className={GLYPH} style={{ color }}>
      <Icon />
    </span>
  );
}

type IconShelfProps = {
  face: Face;
  color: string;
  onColorChange: (color: string) => void;
  onPick: (index: number) => void;
};

function IconShelf({ face, color, onColorChange, onPick }: IconShelfProps) {
  return (
    <div className='flex flex-col gap-3 p-3'>
      <div
        role='radiogroup'
        aria-label='Colour'
        className='flex items-center justify-between'
      >
        {INKS.map((ink) => (
          <button
            key={ink.label}
            type='button'
            role='radio'
            aria-label={`${ink.label} colour`}
            aria-checked={ink.color === color}
            className={INK}
            onClick={() => onColorChange(ink.color)}
          >
            <span
              className='size-4 rounded-full'
              style={{ background: ink.color }}
            />
          </button>
        ))}
      </div>
      <div className='grid grid-cols-7 gap-1' style={{ color }}>
        {ICONS.map(({ label, Icon }, index) => (
          <button
            key={label}
            type='button'
            aria-label={label}
            aria-pressed={face.kind === 'icon' && face.index === index}
            className={ICON_CELL}
            onClick={() => onPick(index)}
          >
            <Icon />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function EmojiPicker04() {
  const memory = usePickerMemory();
  const [face, setFace] = useState<Face>({ kind: 'emoji', glyph: '🌱' });
  const [kind, setKind] = useState<Kind>('emoji');
  const [color, setColor] = useState(INKS[1].color);
  const [step, setStep] = useState(1);
  const [isOpen, setIsOpen] = useState(false);

  function wear(next: Face) {
    setFace(next);
    setIsOpen(false);
  }

  function shuffle() {
    setFace(randomFaceOf(kind, step));
    setStep(step + 1);
  }

  return (
    <article className={PAGE}>
      <Popover open={isOpen} onOpenChange={(open) => setIsOpen(open)}>
        <PopoverTrigger className={FACE} aria-label={triggerLabelOf(face)}>
          <FaceGlyph face={face} color={color} />
        </PopoverTrigger>
        <PopoverContent
          align='start'
          className='w-76 max-w-[calc(100vw-2rem)] overflow-hidden p-0'
        >
          <div className='flex items-center gap-1 p-2 pb-0'>
            <Segments
              label='Kind of icon'
              value={kind}
              segments={KINDS}
              onValueChange={setKind}
            />
            <Button
              variant='ghost'
              size='icon-sm'
              className='ml-auto'
              aria-label='Pick one at random'
              onClick={shuffle}
            >
              <ShuffleIcon />
            </Button>
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label='Remove the icon'
              disabled={face.kind === 'none'}
              onClick={() => wear(NO_FACE)}
            >
              <Trash2Icon />
            </Button>
          </div>
          {kind === 'icon' && (
            <IconShelf
              face={face}
              color={color}
              onColorChange={setColor}
              onPick={(index) => wear({ kind: 'icon', index })}
            />
          )}
          {kind === 'emoji' && (
            <EmojiPicker
              memory={memory}
              onPick={(glyph) => wear({ kind: 'emoji', glyph })}
            />
          )}
        </PopoverContent>
      </Popover>
      <div className='flex flex-col gap-1.5'>
        <h2 className='text-2xl font-semibold text-balance'>
          Garden plan for spring
        </h2>
        <p className='text-muted-foreground text-[13px] text-pretty'>
          What goes in the ground, bed by bed, and who waters it. The icon above
          follows the page into the sidebar and the links to it.
        </p>
      </div>
    </article>
  );
}

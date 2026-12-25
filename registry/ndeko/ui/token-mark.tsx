import { hashOf, pickedFrom } from '@/registry/ndeko/lib/seeded';
import { cn } from '@/registry/ndeko/lib/utils';

const MARK = 'relative inline-flex shrink-0';

const DISC = 'size-full rounded-full';

const BADGE = 'ring-card absolute -right-1 -bottom-1 rounded-full ring-2';

const GLYPHS = [
  'M10 21 16 9l6 12M12.4 17h7.2',
  'M9 13h14M9 19h14M16 9v14',
  'M10 10h12v12H10zM16 10v12',
  'M16 8a8 8 0 1 0 8 8M16 12v4h8',
  'M9 21V11l7 6 7-6v10',
  'M16 8l8 8-8 8-8-8zM16 13v6',
  'M10 22c0-7 5-12 12-12M10 10c7 0 12 5 12 12',
  'M8 16h4l3-6 3 12 2-6h4',
];

const GLYPH_SHIFT = 9;

export type TokenMarkSize = 'xs' | 'sm' | 'md' | 'lg';

const SIZE_CLASS: Record<TokenMarkSize, string> = {
  xs: 'size-4',
  sm: 'size-6',
  md: 'size-8',
  lg: 'size-11',
};

const BADGE_CLASS: Record<TokenMarkSize, string> = {
  xs: 'size-2',
  sm: 'size-3',
  md: 'size-3.5',
  lg: 'size-5',
};

function roleOf(isNamed: boolean) {
  if (isNamed) {
    return 'img';
  }
  return undefined;
}

type DiscProps = {
  seed: string;
  className: string;
};

function Disc({ seed, className }: DiscProps) {
  const hash = hashOf(seed);
  const hue = hash % 360;
  const glyph = pickedFrom(GLYPHS, hash, GLYPH_SHIFT);

  return (
    <svg viewBox='0 0 32 32' aria-hidden='true' className={className}>
      <circle cx='16' cy='16' r='16' fill={`oklch(0.56 0.14 ${hue})`} />
      <path
        d={glyph}
        fill='none'
        stroke='white'
        strokeWidth='2.25'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
}

export type TokenMarkProps = {
  /** The name or symbol of the token. The same text gives the same mark everywhere. */
  seed: string;
  /** The seed of a second, smaller mark in the corner, such as the network of the token. */
  badge?: string;
  size?: TokenMarkSize;
  /** The accessible name. Without it the mark is decorative. */
  title?: string;
  className?: string;
};

export function TokenMark({
  seed,
  badge,
  size = 'md',
  title,
  className,
}: TokenMarkProps) {
  const isNamed = title !== undefined;
  const hasBadge = badge !== undefined;

  return (
    <span
      data-slot='token-mark'
      role={roleOf(isNamed)}
      aria-label={title}
      aria-hidden={!isNamed}
      className={cn(MARK, SIZE_CLASS[size], className)}
    >
      <Disc seed={seed} className={DISC} />
      {hasBadge && (
        <Disc seed={badge} className={cn(BADGE, BADGE_CLASS[size])} />
      )}
    </span>
  );
}

import type { ReactNode } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';

import { Reveal } from './reveal';

/* The type scale of the home page. Every heading and paragraph of a section picks from these. */
export const DISPLAY_TITLE =
  'text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.035em] text-balance sm:text-6xl lg:text-7xl lg:leading-[1.06]';
export const SECTION_TITLE =
  'text-[1.75rem] leading-[1.12] font-semibold tracking-[-0.03em] text-balance sm:text-4xl lg:text-[2.625rem] lg:leading-[1.08]';
export const SECTION_LEAD =
  'text-muted-foreground text-base text-pretty sm:text-lg sm:leading-[1.5]';

export const STAGGER_MS = 60;

type TwoToneProps = {
  /** The half a person must read, in the text colour. */
  lead?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** One sentence in two tones: what it is, then the rest, quieter. */
export function TwoTone({ lead, children, className }: TwoToneProps) {
  return (
    <p className={cn(SECTION_LEAD, className)}>
      {lead && <span className='text-foreground font-medium'>{lead} </span>}
      {children}
    </p>
  );
}

type SectionHeadingProps = {
  id: string;
  title: ReactNode;
  lead?: ReactNode;
  description: ReactNode;
  align?: 'center' | 'start';
  action?: ReactNode;
  className?: string;
};

/** A title and one two-tone sentence, set in line with the text inside the tray under them. The lines settle one after the other. */
export function SectionHeading({
  id,
  title,
  lead,
  description,
  align = 'start',
  action,
  className,
}: SectionHeadingProps) {
  const isCentered = align === 'center';

  return (
    <div
      className={cn(
        'flex flex-wrap items-end justify-between gap-x-10 gap-y-6',
        isCentered && 'flex-col items-center text-center',
        className
      )}
    >
      <div
        className={cn(
          'flex max-w-2xl flex-col gap-3',
          isCentered && 'items-center'
        )}
      >
        <Reveal>
          <h2 id={id} className={SECTION_TITLE}>
            {title}
          </h2>
        </Reveal>
        <Reveal delay={STAGGER_MS}>
          <TwoTone lead={lead}>{description}</TwoTone>
        </Reveal>
      </div>
      {action && <Reveal delay={STAGGER_MS * 2}>{action}</Reveal>}
    </div>
  );
}

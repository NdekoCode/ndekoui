import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';

import { PauseOffscreen } from '@/app/_site/pause-offscreen';
import { CodexMark } from '@/app/_site/brand-marks';
import { ClaudeMark, CursorMark } from '@/app/_site/open-in/tool-marks';
import { ShadcnMark } from '@/app/mcp/_components/client-marks';
import { MCP_PAGE_PATH } from '@/app/mcp/_shared/mcp-config';
import { ArrowRightIcon, ReactBrandIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { DISPLAY_TITLE, TwoTone } from './section-heading';
import { StateChip } from './state-chip';
import { TileField } from './tile-field';

/* One grain wash of the primary colour poured from the top centre of the hero. */
const HERO_WASH =
  'grain-wash absolute inset-x-0 top-0 h-[40rem] [--wash-a:50%_0%] [--wash-b:50%_0%] [--wash-strength:0.5]';

const SETTLE_STEP_MS = 70;

function settleDelayOf(step: number): CSSProperties {
  const delay = step * SETTLE_STEP_MS;
  return { animationDelay: `${delay}ms` };
}

type SettleProps = {
  step: number;
  /** A large surface fades and rises without the blur. */
  isLarge?: boolean;
  /**
   * The title, the largest text of the page: it sharpens and rises without fading in. A browser
   * counts a line still at opacity 0 as not shown, and a slow phone would wait seconds for it.
   */
  isShownAtOnce?: boolean;
  className?: string;
  children: ReactNode;
};

function settleClassOf(isLarge: boolean, isShownAtOnce: boolean) {
  if (isShownAtOnce) {
    return 'motion-safe:animate-sharpen';
  }
  if (isLarge) {
    return 'motion-safe:animate-settle-plain';
  }
  return 'motion-safe:animate-settle';
}

/** One line of the hero: it sharpens and rises into place on load, a beat after the line above it. */
function Settle({
  step,
  isLarge = false,
  isShownAtOnce = false,
  className,
  children,
}: SettleProps) {
  return (
    <div
      style={settleDelayOf(step)}
      className={cn(settleClassOf(isLarge, isShownAtOnce), className)}
    >
      {children}
    </div>
  );
}

/** Behind the header and the hero: the brand glow and the tiles. */
export function HeroBackdrop() {
  return (
    <PauseOffscreen
      aria-hidden='true'
      className='pointer-events-none absolute inset-x-0 top-0 -z-10 h-[64rem] mask-b-from-60%'
    >
      <div className={HERO_WASH} />
      <TileField className='top-24' />
    </PauseOffscreen>
  );
}

const EDITOR_DISC =
  'bg-card hairline-ring ring-border flex size-6 items-center justify-center rounded-full [&_svg]:size-3.5';

/** Three of the editors that connect to the library, one over the edge of the next. */
function EditorDiscs() {
  return (
    <span aria-hidden='true' className='-ms-1.5 flex -space-x-1.5'>
      <span className={EDITOR_DISC}>
        <ClaudeMark />
      </span>
      <span className={EDITOR_DISC}>
        <CodexMark />
      </span>
      <span className={EDITOR_DISC}>
        <CursorMark />
      </span>
    </span>
  );
}

function InstallSentence() {
  return (
    <TwoTone
      lead={
        <>
          Copy them with the{' '}
          <ShadcnMark className='mb-0.5 inline size-[0.95em]' /> shadcn CLI, or
          let your editor install them.
        </>
      }
      className='max-w-2xl'
    >
      <span className='sm:block'>Free, open source and yours to change.</span>
    </TwoTone>
  );
}

/** The first screen. Its children are the product view, which settles last. */
export function HomeHero({ children }: { children: ReactNode }) {
  return (
    <section
      aria-labelledby='home-title'
      className='flex flex-col items-center px-2 pt-12 text-center sm:px-4 sm:pt-16'
    >
      <div className='flex flex-col items-center gap-6 px-2'>
        <Settle step={0} isShownAtOnce>
          <h1 id='home-title' className={cn(DISPLAY_TITLE, 'max-w-5xl')}>
            <ReactBrandIcon
              aria-hidden
              className='mb-[0.12em] inline size-[0.82em] text-[#58c4dc]'
            />{' '}
            React components that animate every change of{' '}
            <StateChip>state</StateChip>
          </h1>
        </Settle>
        <Settle step={1}>
          <InstallSentence />
        </Settle>
      </div>
      <Settle
        step={2}
        className='mt-8 flex flex-wrap items-center justify-center gap-3'
      >
        <Button
          size='lg'
          nativeButton={false}
          className='rounded-full px-5'
          render={<Link href='/components' />}
        >
          Browse components
          <ArrowRightIcon />
        </Button>
        <Button
          size='lg'
          variant='outline'
          nativeButton={false}
          className='rounded-full px-5'
          render={<Link href={MCP_PAGE_PATH} />}
        >
          <EditorDiscs />
          Connect your editor
        </Button>
      </Settle>
      <Settle step={3} isLarge className='mt-12 w-full max-w-[112rem] sm:mt-14'>
        {children}
      </Settle>
    </section>
  );
}

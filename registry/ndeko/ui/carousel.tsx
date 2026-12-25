'use client';

import { useCarousel } from '@/components/core/carousel';
import { ChevronLeftIcon, ChevronRightIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

type CarouselPartProps = { className?: string };

const DOT =
  'group/dot focus-visible:ring-ring/25 flex h-6 cursor-pointer items-center px-1 outline-none focus-visible:rounded-sm focus-visible:ring-[3px]';

const DOT_MARK =
  'block size-1.5 rounded-full transition-[scale,background-color] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const DOT_ON = 'bg-foreground scale-125';

const DOT_OFF = 'bg-foreground/20 group-hover/dot:bg-foreground/40';

function dotToneOf(isActive: boolean) {
  if (isActive) {
    return DOT_ON;
  }
  return DOT_OFF;
}

function positionsOf(itemsCount: number, lastIndex: number) {
  if (itemsCount === 0) {
    return 0;
  }
  return lastIndex + 1;
}

function CarouselArrows({ className }: CarouselPartProps) {
  const { canGoNext, canGoPrevious, next, previous } = useCarousel();

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <Button
        variant='outline'
        size='icon-sm'
        aria-label='Previous slide'
        disabled={!canGoPrevious}
        focusableWhenDisabled
        onClick={previous}
      >
        <ChevronLeftIcon />
      </Button>
      <Button
        variant='outline'
        size='icon-sm'
        aria-label='Next slide'
        disabled={!canGoNext}
        focusableWhenDisabled
        onClick={next}
      >
        <ChevronRightIcon />
      </Button>
    </div>
  );
}

function CarouselDots({ className }: CarouselPartProps) {
  const { index, itemsCount, lastIndex, setIndex } = useCarousel();
  const positions = positionsOf(itemsCount, lastIndex);

  return (
    <div className={cn('flex items-center', className)}>
      {Array.from({ length: positions }, (_, position) => {
        const isActive = position === index;
        return (
          <button
            key={position}
            type='button'
            aria-label={`Go to slide ${position + 1}`}
            aria-current={isActive}
            className={DOT}
            onClick={() => setIndex(position)}
          >
            <span className={cn(DOT_MARK, dotToneOf(isActive))} />
          </button>
        );
      })}
    </div>
  );
}

function CarouselCount({ className }: CarouselPartProps) {
  const { index, itemsCount, lastIndex } = useCarousel();
  const positions = positionsOf(itemsCount, lastIndex);
  const shown = index + 1;

  return (
    <p
      aria-live='polite'
      className={cn('text-muted-foreground text-xs tabular-nums', className)}
    >
      {`${shown} of ${positions}`}
    </p>
  );
}

export {
  Carousel,
  CarouselAutoplayToggle,
  CarouselContent,
  CarouselItem,
  CarouselProgress,
  CarouselThumbnail,
  CarouselThumbnails,
  useCarousel,
} from '@/components/core/carousel';

export { CarouselArrows, CarouselCount, CarouselDots };

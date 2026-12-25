'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import {
  Carousel,
  CarouselArrows,
  CarouselContent,
  CarouselItem,
} from '@/registry/ndeko/ui/carousel';

const CARD =
  'bg-background hairline-ring ring-border w-full min-w-0 max-w-2xl rounded-2xl p-4';

const DAY =
  'bg-card hairline-ring ring-border focus-visible:ring-ring flex w-full cursor-pointer flex-col items-start gap-2 rounded-xl p-3 text-left shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-[background-color,scale] duration-150 outline-none active:scale-[0.98] focus-visible:ring-2';

const DAY_ON = 'bg-primary/[0.08] ring-primary/50';

const PEEK = 2.4;

const OUTINGS = [
  {
    day: 'Mon 4',
    title: 'Dawn bird walk',
    detail:
      'Meet at the weir at 5:40. Two hours, flat ground, bring binoculars if you have some.',
    places: 6,
  },
  {
    day: 'Tue 5',
    title: 'Bread from the wood oven',
    detail: 'Shape a loaf at 14:00, take it home warm at 17:00.',
    places: 2,
  },
  {
    day: 'Wed 6',
    title: 'Rowing for beginners',
    detail: 'Life jackets are there. You will get wet up to the knees.',
    places: 0,
  },
  {
    day: 'Thu 7',
    title: 'Map reading',
    detail: 'Three hours in the hills with a paper map and no phone.',
    places: 9,
  },
  {
    day: 'Fri 8',
    title: 'Moth evening',
    detail: 'A lamp, a white sheet and a biologist. Starts at 21:30.',
    places: 14,
  },
  {
    day: 'Sat 9',
    title: 'Long ridge hike',
    detail: 'Eighteen kilometres, 700 metres up. Good shoes only.',
    places: 1,
  },
  {
    day: 'Sun 10',
    title: 'Quiet morning swim',
    detail: 'The lake is at 17 degrees. Soup afterwards.',
    places: 5,
  },
];

function placesTextOf(places: number) {
  if (places === 0) {
    return 'Full';
  }
  if (places === 1) {
    return '1 place left';
  }
  return `${places} places left`;
}

function placesToneOf(places: number) {
  if (places === 0) {
    return 'secondary';
  }
  if (places <= 2) {
    return 'warning';
  }
  return 'success';
}

export default function Carousel03() {
  const [picked, setPicked] = useState(0);
  const { day, title, detail } = OUTINGS[picked];

  return (
    <section aria-label='Outings of the week' className={CARD}>
      <Carousel aria-label='Days' slidesPerView={PEEK} className='rounded-xl'>
        <div className='flex items-center justify-between gap-3 pb-3'>
          <h3 className='text-sm font-medium'>This week at the lodge</h3>
          <CarouselArrows />
        </div>
        <CarouselContent>
          {OUTINGS.map((outing, index) => {
            const isPicked = index === picked;
            return (
              <CarouselItem key={outing.day} className='p-1'>
                <button
                  type='button'
                  aria-pressed={isPicked}
                  className={cn(DAY, isPicked && DAY_ON)}
                  onClick={() => setPicked(index)}
                >
                  <span className='text-muted-foreground text-xs tabular-nums'>
                    {outing.day}
                  </span>
                  <span className='line-clamp-2 min-h-10 text-[13px] leading-5 font-medium'>
                    {outing.title}
                  </span>
                  <Badge variant={placesToneOf(outing.places)}>
                    {placesTextOf(outing.places)}
                  </Badge>
                </button>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>
      <div aria-live='polite' className='px-1 pt-3'>
        <p className='text-[13px] font-medium'>{`${day}, ${title}`}</p>
        <p className='text-muted-foreground min-h-10 text-[13px] text-pretty'>
          {detail}
        </p>
      </div>
    </section>
  );
}

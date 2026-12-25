'use client';

import { useState } from 'react';

import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Button } from '@/registry/ndeko/ui/button';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';
import { Rating, ratingTextOf } from '@/registry/ndeko/ui/rating';
import { Textarea } from '@/registry/ndeko/ui/textarea';

const CARD =
  'bg-card hairline-ring ring-border w-full min-w-0 max-w-md rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const PARTS = ['Comfort', 'Cleanliness', 'Welcome', 'Location'];

const NO_SCORES = PARTS.map(() => 0);

function averageOf(scores: number[]) {
  const given = scores.filter((score) => score > 0);
  if (given.length === 0) {
    return 0;
  }
  let total = 0;
  for (const score of given) {
    total += score;
  }
  return total / given.length;
}

function leftTextOf(left: number) {
  if (left === 0) {
    return 'Ready to send.';
  }
  if (left === 1) {
    return '1 part left to rate.';
  }
  return `${left} parts left to rate.`;
}

function averageTextOf(average: number) {
  if (average === 0) {
    return 'No score yet';
  }
  return `${average.toFixed(1)} on average`;
}

export default function Rating01() {
  const [scores, setScores] = useState(NO_SCORES);
  const [comment, setComment] = useState('');
  const [isSent, setIsSent] = useState(false);
  const average = averageOf(scores);
  const left = scores.filter((score) => score === 0).length;
  const sentComment = comment.trim();

  return (
    <section aria-label='Your stay' className={CARD}>
      <AnimatedSize>
        <div className='flex items-center gap-3 pb-4'>
          <MeshTile
            seed='Copper Attic'
            className='size-12 shrink-0 rounded-lg'
          />
          <div className='min-w-0 flex-1'>
            <h3 className='truncate text-sm font-medium'>
              Copper Attic, two nights
            </h3>
            <p
              aria-live='polite'
              className='text-muted-foreground text-xs tabular-nums'
            >
              {averageTextOf(average)}
            </p>
          </div>
        </div>
        {isSent ? (
          <div
            key='sent'
            className='flex flex-col items-center gap-3 py-2 text-center'
          >
            <DrawnCheck tone='success' className='size-9' />
            <p className='text-sm font-medium'>Your review is with the host</p>
            <Rating label='Your average' value={average} readOnly />
            {sentComment && (
              <p className='text-muted-foreground text-[13px] text-pretty'>
                {sentComment}
              </p>
            )}
            <Button variant='outline' onClick={() => setIsSent(false)}>
              Change my review
            </Button>
          </div>
        ) : (
          <div key='form' className='flex flex-col gap-4'>
            <ul className='flex flex-col gap-1'>
              {PARTS.map((part, index) => (
                <li
                  key={part}
                  className='flex h-9 items-center justify-between gap-3'
                >
                  <span className='text-[13px]'>{part}</span>
                  <div className='flex items-center gap-2'>
                    <span className='text-muted-foreground text-xs tabular-nums'>
                      {ratingTextOf(scores[index], 5)}
                    </span>
                    <Rating
                      label={part}
                      value={scores[index]}
                      onValueChange={(next) =>
                        setScores(scores.with(index, next))
                      }
                    />
                  </div>
                </li>
              ))}
            </ul>
            <Textarea
              className='min-h-20'
              aria-label='Comment for the host'
              placeholder='Anything the host should know'
              value={comment}
              onChange={(event) => setComment(event.target.value)}
            />
            <div className='flex items-center justify-between gap-3'>
              <p className='text-muted-foreground text-xs tabular-nums'>
                {leftTextOf(left)}
              </p>
              <Button disabled={left > 0} onClick={() => setIsSent(true)}>
                Send the review
              </Button>
            </div>
          </div>
        )}
      </AnimatedSize>
    </section>
  );
}

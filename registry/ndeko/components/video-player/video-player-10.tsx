'use client';

import { useState } from 'react';

import { formatClock, spokenClockOf } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  MediaSeekBar,
  SpeedButton,
  useMediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Textarea } from '@/registry/ndeko/ui/textarea';
import {
  VideoControls,
  VideoPlayer,
  VideoStage,
} from '@/registry/ndeko/ui/video-player';

import { CARD, ControlRow, markStyleOf } from './_parts/control-row';
import { Scene } from './_parts/scene';

const DURATION = 72_000;

const SHOWN_FOR = 5_000;

const ME = 'Sam Ferreira';

const PIN =
  'focus-visible:ring-ring/40 absolute top-0 -translate-x-1/2 rounded-full outline-none transition-[scale] duration-150 ease-(--ease-out-strong) hover:scale-110 focus-visible:ring-[3px] motion-reduce:transition-none';

const ROW =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.04] flex w-full items-start gap-2.5 rounded-lg p-2 text-start transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const ACTIVE_ROW = 'bg-primary/10 hover:bg-primary/10';

type Comment = {
  id: number;
  author: string;
  at: number;
  text: string;
};

const FIRST_COMMENTS: readonly Comment[] = [
  {
    id: 1,
    author: 'Noor Haddad',
    at: 6_000,
    text: 'The boat should enter a second later',
  },
  {
    id: 2,
    author: 'Tomas Verrill',
    at: 27_000,
    text: 'Lovely light here, keep this one',
  },
  {
    id: 3,
    author: 'Noor Haddad',
    at: 51_000,
    text: 'Can we hold on the waves until the music ends?',
  },
];

function isActiveAt(comment: Comment, position: number) {
  const since = position - comment.at;
  return since >= 0 && since < SHOWN_FOR;
}

function withComment(comments: readonly Comment[], at: number, text: string) {
  const ids = comments.map((comment) => comment.id);
  const id = Math.max(0, ...ids) + 1;
  const next = [...comments, { id, author: ME, at, text }];
  return next.sort((first, second) => first.at - second.at);
}

type CommentRowProps = {
  comment: Comment;
  isActive: boolean;
  onPick: () => void;
};

function CommentRow({ comment, isActive, onPick }: CommentRowProps) {
  return (
    <button
      type='button'
      className={cn(ROW, isActive && ACTIVE_ROW)}
      onClick={onPick}
    >
      <Avatar seed={comment.author} className='size-6' />
      <span className='min-w-0 flex-1'>
        <span className='flex items-baseline justify-between gap-2'>
          <span className='truncate text-xs font-medium'>{comment.author}</span>
          <span className='text-primary-ink text-xs tabular-nums'>
            {formatClock(comment.at)}
          </span>
        </span>
        <span className='block text-[13px] wrap-anywhere'>{comment.text}</span>
      </span>
    </button>
  );
}

export default function VideoPlayer10() {
  const player = useMediaPlayer({ duration: DURATION });
  const [comments, setComments] = useState(FIRST_COMMENTS);
  const [draft, setDraft] = useState('');
  const text = draft.trim();

  function write(event: React.ChangeEvent<HTMLTextAreaElement>) {
    player.pause();
    setDraft(event.target.value);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (text === '') {
      return;
    }
    const { position } = player.peek();
    setComments(withComment(comments, position, text));
    setDraft('');
  }

  return (
    <div className={cn(CARD, '@container w-full max-w-4xl p-3')}>
      <div className='grid gap-4 @2xl:grid-cols-[minmax(0,1fr)_18rem]'>
        <div className='min-w-0'>
          <VideoPlayer
            player={player}
            label='Harbour film, draft 3'
            className='rounded-lg'
          >
            <VideoStage player={player}>
              <Scene kind='coast' time={player.position} />
            </VideoStage>
            <VideoControls player={player}>
              <div className='relative h-6'>
                {comments.map(({ id, author, at }) => (
                  <button
                    key={id}
                    type='button'
                    className={PIN}
                    style={markStyleOf(at, DURATION)}
                    aria-label={`Comment from ${author} at ${spokenClockOf(at)}`}
                    onClick={() => player.seek(at)}
                  >
                    <Avatar seed={author} className='size-6' />
                  </button>
                ))}
              </div>
              <MediaSeekBar player={player} label='Seek in the draft' />
              <ControlRow player={player}>
                <SpeedButton player={player} />
              </ControlRow>
            </VideoControls>
          </VideoPlayer>
        </div>
        <div className='flex min-w-0 flex-col gap-3'>
          <div className='flex items-baseline justify-between px-2'>
            <h3 className='text-sm font-medium'>Harbour film, draft 3</h3>
            <span className='text-muted-foreground text-xs tabular-nums'>
              {`${comments.length} comments`}
            </span>
          </div>
          <ol className='flex max-h-72 flex-col gap-0.5 overflow-y-auto'>
            {comments.map((comment) => (
              <li key={comment.id}>
                <CommentRow
                  comment={comment}
                  isActive={isActiveAt(comment, player.position)}
                  onPick={() => player.seek(comment.at)}
                />
              </li>
            ))}
          </ol>
          <form
            className='mt-auto flex flex-col items-end gap-2'
            onSubmit={submit}
          >
            <Textarea
              value={draft}
              onChange={write}
              className='w-full'
              aria-label='Your comment'
              placeholder='Say what you see at this moment'
            />
            <Button type='submit' disabled={text === ''}>
              {`Comment at ${formatClock(player.position)}`}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

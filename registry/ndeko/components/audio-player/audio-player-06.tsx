'use client';

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useId } from 'react';

import { GripVerticalIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { formatClock } from '@/registry/ndeko/lib/media-clock';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AudioPlayer,
  MediaClock,
  MediaControls,
  MediaSeekBar,
} from '@/registry/ndeko/ui/audio-player';
import { Button } from '@/registry/ndeko/ui/button';
import { presenceMarkOf } from '@/registry/ndeko/ui/media-scrubber';

import { CoverArt } from './_parts/cover-art';
import { Transport, usePlaylist, type Playlist } from './_parts/playlist';
import {
  CARD,
  LOW_TIDE,
  TrackLabel,
  TRACKS,
  type Track,
} from './_parts/tracks';

const TRAVEL = { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' };

const ROW =
  'bg-card data-current:bg-primary/10 flex items-center gap-2 rounded-lg py-1.5 pe-1 data-dragging:shadow-[0_4px_12px_rgb(0_0_0/0.12)]';

const GRIP =
  'text-muted-foreground hover:text-foreground cursor-grab touch-none in-data-dragging:cursor-grabbing';

const PICK =
  'focus-visible:ring-ring/25 flex min-w-0 flex-1 items-center gap-2.5 rounded-md outline-none focus-visible:ring-[3px]';

const EMPTY =
  'text-muted-foreground flex flex-col items-center gap-2 py-6 text-center text-[13px]';

type QueueRowProps = {
  playlist: Playlist;
  track: Track;
};

function QueueRow({ playlist, track }: QueueRowProps) {
  const {
    attributes,
    isDragging,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: track.id, transition: TRAVEL });
  const isCurrent = playlist.track.id === track.id;
  const style: React.CSSProperties = {
    position: 'relative',
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: Number(isDragging),
  };

  function removeTrack() {
    playlist.setOrder((order) => order.filter((item) => item.id !== track.id));
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-dragging={presenceMarkOf(isDragging)}
      data-current={presenceMarkOf(isCurrent)}
      className={ROW}
    >
      <Button
        variant='ghost'
        size='icon-sm'
        className={GRIP}
        {...attributes}
        {...listeners}
        aria-label={`Move ${track.title}`}
      >
        <GripVerticalIcon />
      </Button>
      <button
        type='button'
        className={PICK}
        aria-current={isCurrent || undefined}
        onClick={() => playlist.pick(track)}
      >
        <CoverArt cover={track.cover} className='size-9' />
        <TrackLabel track={track} className='flex-1' />
        <span className='text-muted-foreground text-xs tabular-nums'>
          {formatClock(track.duration)}
        </span>
      </button>
      <Button
        variant='ghost'
        size='icon-sm'
        disabled={isCurrent}
        aria-label={`Remove ${track.title} from the queue`}
        title='Remove from the queue'
        onClick={removeTrack}
      >
        <XIcon />
      </Button>
    </div>
  );
}

export default function AudioPlayer06() {
  const dndId = useId();
  const playlist = usePlaylist(TRACKS, LOW_TIDE);
  const { order, player, setOrder, track } = playlist;
  const hasOnlyCurrent = order.length <= 1;
  const isWhole = order.length === TRACKS.length;
  const ids = order.map((item) => item.id);
  const sensors = useSensors(
    useSensor(MouseSensor),
    useSensor(TouchSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function moveTrack({ active, over }: DragEndEvent) {
    if (!over) {
      return;
    }
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    setOrder(arrayMove([...order], from, to));
  }

  return (
    <div className={cn(CARD, 'w-full max-w-md p-3')}>
      <AudioPlayer player={player} label='Now playing' className='rounded-lg'>
        <MediaControls className='flex flex-col gap-1 px-1'>
          <MediaSeekBar player={player} label={`Seek in ${track.title}`} />
          <div className='flex items-center justify-between'>
            <MediaClock player={player} />
            <Transport playlist={playlist} />
          </div>
        </MediaControls>
      </AudioPlayer>
      <div className='flex h-9 items-center justify-between ps-2'>
        <h3 className='text-sm font-medium'>Queue</h3>
        <div className='flex gap-1'>
          {!isWhole && (
            <Button
              variant='ghost'
              size='sm'
              className='rounded-md'
              onClick={() => setOrder(TRACKS)}
            >
              Restore queue
            </Button>
          )}
          {!hasOnlyCurrent && (
            <Button
              variant='ghost'
              size='sm'
              className='rounded-md'
              onClick={() => setOrder([track])}
            >
              Clear queue
            </Button>
          )}
        </div>
      </div>
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={moveTrack}
      >
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <div className='flex flex-col gap-0.5'>
            {order.map((item) => (
              <QueueRow key={item.id} playlist={playlist} track={item} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {hasOnlyCurrent && (
        <p className={EMPTY}>Nothing comes after this track</p>
      )}
    </div>
  );
}

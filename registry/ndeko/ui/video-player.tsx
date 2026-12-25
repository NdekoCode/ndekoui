'use client';

import {
  CaptionsIcon,
  MaximizeIcon,
  MinimizeIcon,
  PictureInPictureIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  hasCommandKey,
  MediaControls,
  MediaFrame,
  playGlyphOf,
  type MediaFrameProps,
  type MediaPlayer,
  type PlayerPartProps,
} from '@/registry/ndeko/ui/audio-player';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import { presenceMarkOf } from '@/registry/ndeko/ui/media-scrubber';

const PLAYER =
  'dark group/video bg-background text-foreground isolate aspect-video w-full overflow-hidden rounded-xl select-none [&:fullscreen]:aspect-auto [&:fullscreen]:rounded-none';

const STAGE = 'absolute inset-0 size-full cursor-pointer';

const VIDEO = 'size-full object-contain';

const BIG_PLAY =
  'pointer-events-none absolute inset-0 flex items-center justify-center max-sm:group-has-data-[slot=video-controls]/video:pb-16 opacity-0 transition-opacity duration-200 data-shown:opacity-100';

const BIG_PLAY_MARK =
  'bg-primary text-primary-foreground flex size-14 max-sm:size-11 items-center justify-center rounded-full shadow-[0_1px_3px_rgb(0_0_0/0.3)] [&_svg]:size-6';

const CONTROLS =
  '@container absolute inset-x-0 bottom-0 z-10 bg-linear-to-t from-black/75 to-transparent px-3 pt-10 pb-2 opacity-0 transition-opacity duration-200 group-hover/video:opacity-100 group-has-focus-visible/video:opacity-100 group-focus-visible/video:opacity-100 data-shown:opacity-100 pointer-coarse:opacity-100';

const CAPTION_LAYER =
  'pointer-events-none absolute inset-x-4 bottom-20 z-10 flex justify-center';

const CAPTION =
  'max-w-[90%] rounded-md bg-black/75 px-2.5 py-1 text-center text-[13px] text-balance text-white transition-opacity duration-150 starting:opacity-0 sm:text-sm';

// NOTE: shown from `start` until `end`, in milliseconds.
type CaptionCue = {
  start: number;
  end: number;
  text: string;
};

function isSaidAt(cue: CaptionCue, position: number) {
  const hasStarted = cue.start <= position;
  const hasEnded = cue.end <= position;
  return hasStarted && !hasEnded;
}

function cueTextAt(cues: readonly CaptionCue[], position: number) {
  const cue = cues.find((candidate) => isSaidAt(candidate, position));
  return cue?.text;
}

type VideoPlayerProps = Omit<MediaFrameProps, 'onKey'>;

function VideoPlayer({ player, className, ...props }: VideoPlayerProps) {
  function pressKey(event: React.KeyboardEvent) {
    const isFullscreenKey = event.key.toLowerCase() === 'f';
    const shouldExpand = isFullscreenKey && !hasCommandKey(event);
    if (shouldExpand) {
      event.preventDefault();
      player.toggleFullscreen();
      return;
    }
    player.pressKey(event);
  }

  return (
    <MediaFrame
      player={player}
      className={cn(PLAYER, className)}
      onKey={pressKey}
      {...props}
    />
  );
}

type VideoStageProps = {
  player: MediaPlayer;
  poster?: string;
  showsPlay?: boolean;
  children?: React.ReactNode;
};

function VideoStage({
  player,
  poster,
  showsPlay = true,
  children,
}: VideoStageProps) {
  const { source, isPlaying, playState, toggle } = player;
  const hasSource = source !== undefined;

  return (
    <>
      <div className={STAGE} onClick={toggle}>
        {hasSource && (
          <video
            src={source}
            poster={poster}
            playsInline
            preload='metadata'
            className={VIDEO}
          />
        )}
        {!hasSource && children}
      </div>
      {showsPlay && (
        <div
          data-shown={presenceMarkOf(!isPlaying)}
          aria-hidden='true'
          className={BIG_PLAY}
        >
          <span className={BIG_PLAY_MARK}>{playGlyphOf(playState)}</span>
        </div>
      )}
    </>
  );
}

type VideoControlsProps = PlayerPartProps & {
  isPinned?: boolean;
  children?: React.ReactNode;
};

function VideoControls({
  player,
  isPinned = false,
  className,
  children,
}: VideoControlsProps) {
  const isShown = isPinned || !player.isPlaying;

  return (
    <div
      data-slot='video-controls'
      data-shown={presenceMarkOf(isShown)}
      className={cn(CONTROLS, className)}
    >
      <MediaControls className='flex flex-col gap-1'>{children}</MediaControls>
    </div>
  );
}

type VideoCaptionsProps = PlayerPartProps & {
  cues: readonly CaptionCue[];
  isShown?: boolean;
  textClassName?: string;
};

function VideoCaptions({
  player,
  cues,
  isShown = true,
  className,
  textClassName,
}: VideoCaptionsProps) {
  const text = cueTextAt(cues, player.position);
  const hasText = text !== undefined;
  const isVisible = isShown && hasText;

  return (
    <div className={cn(CAPTION_LAYER, className)}>
      {isVisible && (
        <p key={text} className={cn(CAPTION, textClassName)}>
          {text}
        </p>
      )}
    </div>
  );
}

function captionsLabelOf(isShown: boolean) {
  if (isShown) {
    return 'Hide captions';
  }
  return 'Show captions';
}

type CaptionsButtonProps = {
  isShown: boolean;
  onShownChange: (isShown: boolean) => void;
  className?: string;
};

function CaptionsButton({
  isShown,
  onShownChange,
  className,
}: CaptionsButtonProps) {
  return (
    <Button
      variant='ghost'
      size='icon'
      className={className}
      aria-label='Captions'
      aria-pressed={isShown}
      title={captionsLabelOf(isShown)}
      onClick={() => onShownChange(!isShown)}
    >
      <CaptionsIcon />
    </Button>
  );
}

function fullscreenLabelOf(isFullscreen: boolean) {
  if (isFullscreen) {
    return 'Exit full screen';
  }
  return 'Full screen';
}

function pictureLabelOf(isInPicture: boolean) {
  if (isInPicture) {
    return 'Leave picture in picture';
  }
  return 'Picture in picture';
}

function FullscreenButton({ player, className }: PlayerPartProps) {
  const { isFullscreen, toggleFullscreen } = player;
  const label = fullscreenLabelOf(isFullscreen);

  return (
    <Button
      variant='ghost'
      size='icon'
      className={className}
      aria-label={label}
      title={label}
      onClick={toggleFullscreen}
    >
      <Swap swapKey={label}>
        {isFullscreen && <MinimizeIcon />}
        {!isFullscreen && <MaximizeIcon />}
      </Swap>
    </Button>
  );
}

function PictureButton({ player, className }: PlayerPartProps) {
  const { source, isInPicture, togglePicture } = player;
  const label = pictureLabelOf(isInPicture);

  return (
    <Button
      variant='ghost'
      size='icon'
      className={className}
      disabled={source === undefined}
      aria-label={label}
      aria-pressed={isInPicture}
      title={label}
      onClick={togglePicture}
    >
      <PictureInPictureIcon />
    </Button>
  );
}

export {
  CaptionsButton,
  cueTextAt,
  FullscreenButton,
  PictureButton,
  VideoCaptions,
  VideoControls,
  VideoPlayer,
  VideoStage,
  type CaptionCue,
  type CaptionsButtonProps,
  type VideoCaptionsProps,
  type VideoControlsProps,
  type VideoPlayerProps,
  type VideoStageProps,
};

'use client';

import {
  MediaClock,
  MediaSeekBar,
  MuteButton,
  PlayButton,
  SpeedButton,
} from '@/registry/ndeko/ui/audio-player';
import {
  CaptionsButton,
  FullscreenButton,
  VideoCaptions,
  VideoControls,
  VideoPlayer,
  VideoStage,
  type CaptionCue,
} from '@/registry/ndeko/ui/video-player';

import { lessonOf, type CourseProps, type Lesson } from './model';
import { Scene } from './scene';

function cuesOf(lesson: Lesson): CaptionCue[] {
  const step = lesson.duration / lesson.lines.length;
  return lesson.lines.map((text, index) => {
    const start = index * step;
    const end = start + step * 0.9;
    return { start, end, text };
  });
}

export function Theatre({ course, setCourse, player }: CourseProps) {
  const { hasCaptions } = course;
  const lesson = lessonOf(course);

  function changeCaptions(isShown: boolean) {
    setCourse((current) => ({ ...current, hasCaptions: isShown }));
  }

  return (
    <VideoPlayer player={player} label={lesson.title}>
      <VideoStage player={player}>
        <Scene
          kind={lesson.scene}
          position={player.position}
          duration={player.duration}
        />
      </VideoStage>
      <VideoCaptions
        player={player}
        cues={cuesOf(lesson)}
        isShown={hasCaptions}
        className='max-@xl:top-3 max-@xl:bottom-auto'
      />
      <VideoControls player={player}>
        <MediaSeekBar player={player} label='Seek in the lesson' />
        <div className='flex items-center gap-1'>
          <PlayButton player={player} variant='ghost' />
          <MuteButton player={player} />
          <MediaClock player={player} className='ms-1' />
          <div className='ms-auto flex items-center gap-1'>
            <SpeedButton player={player} />
            <CaptionsButton
              isShown={hasCaptions}
              onShownChange={changeCaptions}
            />
            <FullscreenButton player={player} />
          </div>
        </div>
      </VideoControls>
    </VideoPlayer>
  );
}

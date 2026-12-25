'use client';

import { useState } from 'react';

import {
  MediaFailure,
  MediaSeekBar,
  SkipButton,
  SpeedButton,
  useMediaPlayer,
} from '@/registry/ndeko/ui/audio-player';
import {
  CaptionsButton,
  VideoCaptions,
  VideoControls,
  VideoPlayer,
  VideoStage,
  type CaptionCue,
} from '@/registry/ndeko/ui/video-player';

import { ControlRow } from './_parts/control-row';
import { Scene } from './_parts/scene';

const CUES: readonly CaptionCue[] = [
  { start: 0, end: 5_000, text: 'The bay is quiet before the first ferry' },
  { start: 6_000, end: 11_500, text: 'Only one boat goes out at this hour' },
  { start: 13_000, end: 19_000, text: 'It follows the light, not the clock' },
  { start: 24_000, end: 31_000, text: 'By seven the wind has turned' },
  { start: 40_000, end: 48_000, text: 'And everyone on the pier knows it' },
  { start: 62_000, end: 70_000, text: 'The way back is always shorter' },
];

export default function VideoPlayer01() {
  const player = useMediaPlayer({ duration: 96_000 });
  const [hasCaptions, setHasCaptions] = useState(true);

  return (
    <div className='flex w-full max-w-3xl flex-col gap-3'>
      <VideoPlayer player={player} label='Before the first ferry'>
        <VideoStage player={player}>
          <Scene kind='coast' time={player.position} />
        </VideoStage>
        <VideoCaptions player={player} cues={CUES} isShown={hasCaptions} />
        <VideoControls player={player}>
          <MediaSeekBar player={player} label='Seek in the video' />
          <ControlRow player={player}>
            <SkipButton
              player={player}
              distance={-10_000}
              className='@max-md:hidden'
            />
            <SkipButton player={player} className='@max-md:hidden' />
            <SpeedButton player={player} />
            <CaptionsButton
              isShown={hasCaptions}
              onShownChange={setHasCaptions}
            />
          </ControlRow>
        </VideoControls>
      </VideoPlayer>
      <MediaFailure player={player} />
    </div>
  );
}

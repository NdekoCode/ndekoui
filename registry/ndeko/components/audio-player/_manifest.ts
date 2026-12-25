import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'audio-player-01',
    source: 'ndeko',
    title: 'Compact player card',
    description:
      'A small card with the cover, a seek bar, ten second jumps, mute and the time left.',
  },
  {
    name: 'audio-player-02',
    source: 'ndeko',
    title: 'Waveform track',
    description:
      'A track drawn as a waveform to press or drag, with repeat, speed and volume.',
  },
  {
    name: 'audio-player-03',
    source: 'ndeko',
    title: 'Album with track list',
    description:
      'An album cover beside its tracks, where the playing row is marked and the next one starts by itself.',
  },
  {
    name: 'audio-player-04',
    source: 'ndeko',
    title: 'Docked mini player',
    description:
      'A bar at the bottom of a list that opens into the full player and closes with Escape.',
  },
  {
    name: 'audio-player-05',
    source: 'ndeko',
    title: 'Podcast with chapters',
    description:
      'An episode whose seek bar is split by chapter, with a chapter list and the time left at the chosen speed.',
  },
  {
    name: 'audio-player-06',
    source: 'ndeko',
    title: 'Reorderable queue',
    description:
      'A queue whose tracks move by drag or keyboard, can be removed, cleared and restored.',
  },
  {
    name: 'audio-player-07',
    source: 'ndeko',
    title: 'Synced lyrics',
    description:
      'Lyrics that follow the song line by line, where pressing a line plays from there.',
  },
  {
    name: 'audio-player-08',
    source: 'ndeko',
    title: 'Voice message bubbles',
    description:
      'Two voice messages in a chat with waveforms, speed and a transcript, where only one plays at a time.',
  },
  {
    name: 'audio-player-09',
    source: 'ndeko',
    title: 'Mix comparison',
    description:
      'Two mixes of the same song that share one playhead, with a switch between them and matched loudness.',
  },
  {
    name: 'audio-player-10',
    source: 'ndeko',
    title: 'Voice recorder',
    description:
      'A microphone recorder with a level meter, pause and a one minute limit, then playback before saving or deleting.',
  },
  {
    name: 'audio-player-11',
    source: 'ndeko',
    title: 'Sleep timer',
    description:
      'A player that fades out and pauses after a chosen time or at the end of the track.',
  },
  {
    name: 'audio-player-12',
    source: 'ndeko',
    title: 'Equaliser with presets',
    description:
      'Six frequency sliders with presets, a way to switch the equaliser off and your own setting.',
  },
];

import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'video-player-01',
    source: 'ndeko',
    title: 'Full video controls',
    description:
      'A video with seek bar, jumps, volume, speed, captions, full screen and keyboard shortcuts.',
  },
  {
    name: 'video-player-02',
    source: 'ndeko',
    title: 'Chapters with preview',
    description:
      'A seek bar split by chapter that shows the picture under the pointer, with chapter cards below.',
  },
  {
    name: 'video-player-03',
    source: 'ndeko',
    title: 'Caption settings',
    description:
      'Captions with a choice of language, size, position and background that apply at once.',
  },
  {
    name: 'video-player-04',
    source: 'ndeko',
    title: 'Theatre and corner view',
    description:
      'A video that widens to theatre view or keeps playing in the corner while you pick another.',
  },
  {
    name: 'video-player-05',
    source: 'ndeko',
    title: 'Video message with reactions',
    description:
      'A video message where each reaction lands on the timeline at the moment it was given.',
  },
  {
    name: 'video-player-06',
    source: 'ndeko',
    title: 'Course lesson',
    description:
      'A lesson beside its course list, with progress, a next step at the end and a last lesson that unlocks.',
  },
  {
    name: 'video-player-07',
    source: 'ndeko',
    title: 'Clip trimmer',
    description:
      'A strip of frames with two handles that set the start and end of a clip, then loops the part kept.',
  },
  {
    name: 'video-player-08',
    source: 'ndeko',
    title: 'Cut comparison',
    description:
      'Two cuts of one video played together, with a divider to drag or move with the arrow keys.',
  },
  {
    name: 'video-player-09',
    source: 'ndeko',
    title: 'Live broadcast',
    description:
      'A live video you can pause and rewind, showing how far behind you are and a button back to live.',
  },
  {
    name: 'video-player-10',
    source: 'ndeko',
    title: 'Timed comments',
    description:
      'Comments pinned to moments of a video, with a list that follows playback and a form that pauses it.',
  },
];

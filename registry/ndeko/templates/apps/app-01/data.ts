export type Album = {
  id: string;
  title: string;
  artist: string;
  year: number;
  blurb: string;
};

export type LyricLine = {
  at: number;
  text: string;
};

export type Track = {
  id: number;
  title: string;
  album: string;
  seconds: number;
  lyrics: readonly LyricLine[];
};

type FirstPlaylist = {
  name: string;
  tracks: readonly number[];
};

function line(at: number, text: string): LyricLine {
  return { at, text };
}

function track(
  id: number,
  title: string,
  album: string,
  seconds: number
): Track {
  return { id, title, album, seconds, lyrics: [] };
}

export const ALBUMS: readonly Album[] = [
  {
    id: 'harbour',
    title: 'Harbour Lights Out',
    artist: 'Pale Meridian',
    year: 2024,
    blurb: 'Five slow songs recorded in a boat shed, with the rain left in.',
  },
  {
    id: 'orchard',
    title: 'Orchard Radio',
    artist: 'Wren & Hollis',
    year: 2023,
    blurb: 'A kitchen duo with two guitars and one microphone.',
  },
  {
    id: 'glasshouse',
    title: 'Glasshouse Hours',
    artist: 'Ivo Tarn Trio',
    year: 2025,
    blurb: 'Piano, bass and brushes, played after closing time.',
  },
  {
    id: 'static',
    title: 'Static Bloom',
    artist: 'Nine Volt Garden',
    year: 2022,
    blurb: 'Tape loops and borrowed drum machines for long drives.',
  },
];

const BREAKWATER: readonly LyricLine[] = [
  line(0, 'Instrumental'),
  line(14, 'The ferry left its shadow on the water'),
  line(23, 'You left your coat across the kitchen chair'),
  line(33, 'I count the lamps from here to the breakwater'),
  line(43, 'And every other one is you, out there'),
  line(54, 'Keep a light on, keep it low'),
  line(64, 'Let the tide decide how slow'),
  line(75, 'I will know the way by heart'),
  line(86, 'Every harbour is a start'),
  line(104, 'The radio is talking to the weather'),
  line(118, 'It says the morning may be clear'),
];

const WINDFALL: readonly LyricLine[] = [
  line(0, 'Instrumental'),
  line(9, 'There were pears all over the road'),
  line(17, 'And you stopped the van to look'),
  line(26, 'Filled your hat and filled your pockets'),
  line(35, 'Left a note for what you took'),
  line(47, "Windfall, windfall, nobody's fault"),
  line(58, 'Sweet in the middle and bruised in the salt'),
  line(72, 'We sang it home with the windows down'),
];

export const TRACKS: readonly Track[] = [
  track(1, 'Low Water', 'harbour', 214),
  {
    id: 2,
    title: 'Breakwater',
    album: 'harbour',
    seconds: 187,
    lyrics: BREAKWATER,
  },
  track(3, 'The Boat Shed Tapes', 'harbour', 262),
  track(4, 'Rope and Varnish', 'harbour', 198),
  track(5, 'Out Past the Buoy', 'harbour', 305),
  {
    id: 6,
    title: 'Windfall',
    album: 'orchard',
    seconds: 143,
    lyrics: WINDFALL,
  },
  track(7, 'Two Chairs', 'orchard', 169),
  track(8, 'Kettle Song', 'orchard', 121),
  track(9, 'Letters to Hollis', 'orchard', 204),
  track(10, 'Last Bus, First Frost', 'orchard', 233),
  track(11, 'After Closing', 'glasshouse', 341),
  track(12, 'Condensation', 'glasshouse', 276),
  track(13, 'Fern Shadow', 'glasshouse', 228),
  track(14, 'The Night Gardener', 'glasshouse', 412),
  track(15, 'Panes', 'glasshouse', 187),
  track(16, 'Warm Tape', 'static', 219),
  track(17, 'Ring Road at Four', 'static', 254),
  track(18, 'Borrowed Drums', 'static', 176),
  track(19, 'Sodium Yellow', 'static', 298),
  track(20, 'Slow Dial', 'static', 240),
];

export const FIRST_PLAYLISTS: readonly FirstPlaylist[] = [
  {
    name: 'Rain on the skylight',
    tracks: [2, 12, 7, 1, 13, 20],
  },
  {
    name: 'Desk, no talking',
    tracks: [11, 14, 16, 15, 3],
  },
  {
    name: 'Long drive north',
    tracks: [17, 19, 5, 10, 18, 6, 4],
  },
  {
    name: 'Sunday kitchen',
    tracks: [6, 8, 9],
  },
];

export const FIRST_LIKED: readonly number[] = [2, 6, 14, 17];

export function albumOf(id: string) {
  const found = ALBUMS.find((album) => album.id === id);
  return found ?? ALBUMS[0];
}

export function trackOf(id: number) {
  const found = TRACKS.find((track) => track.id === id);
  return found ?? TRACKS[0];
}

export function albumTracks(id: string) {
  return TRACKS.filter((track) => track.album === id);
}

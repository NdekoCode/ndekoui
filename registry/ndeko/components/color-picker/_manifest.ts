import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'color-picker-01',
    source: 'ndeko',
    title: 'Color field',
    description: 'A form field that shows the color and opens the full picker.',
  },
  {
    name: 'color-picker-02',
    source: 'ndeko',
    title: 'Swatches by family',
    description:
      'Twenty four colors in four families, walked with the arrow keys.',
  },
  {
    name: 'color-picker-03',
    source: 'ndeko',
    title: 'Full panel',
    description:
      'Area, hue, opacity, values and swatches, with the color before and the color now.',
  },
  {
    name: 'color-picker-04',
    source: 'ndeko',
    title: 'Gradient builder',
    description:
      'Stops added, dragged, colored and removed on the bar, with the CSS ready to copy.',
  },
  {
    name: 'color-picker-05',
    source: 'ndeko',
    title: 'Palette from one color',
    description:
      'Eleven steps drawn from a base color, each with its contrast on white and on black.',
  },
  {
    name: 'color-picker-06',
    source: 'ndeko',
    title: 'Theme tokens',
    description:
      'The colors of a light and a dark theme edited on a live preview, with the weak text pairs listed.',
  },
  {
    name: 'color-picker-07',
    source: 'ndeko',
    title: 'Recent and kept colors',
    description:
      'Colors become recent once they paint a shape, and the good ones can be kept.',
  },
  {
    name: 'color-picker-08',
    source: 'ndeko',
    title: 'Contrast checker',
    description:
      'The ratio of two colors against each rule, and the nearest text color that passes.',
  },
];

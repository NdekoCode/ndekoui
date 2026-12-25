import type { Layer, SignScreen } from './model';

function layerOf(
  id: number,
  kind: Layer['kind'],
  text: string,
  scale: Layer['scale'],
  align: Layer['align']
): Layer {
  return { id, kind, text, scale, align, isVisible: true };
}

export const FIRST_SCREENS: readonly SignScreen[] = [
  {
    id: 1,
    name: 'Morning board',
    layers: [
      layerOf(1, 'title', 'Good morning from Pier 9', 'large', 'start'),
      layerOf(2, 'text', 'Boats leave every 20 minutes', 'medium', 'start'),
      layerOf(3, 'note', 'Tickets at the green kiosk', 'small', 'start'),
    ],
  },
  {
    id: 2,
    name: 'Next departure',
    layers: [
      layerOf(4, 'note', 'Next boat', 'small', 'middle'),
      layerOf(5, 'title', '10:40', 'large', 'middle'),
      layerOf(6, 'text', 'Harbor Point, platform B', 'medium', 'middle'),
    ],
  },
  {
    id: 3,
    name: 'Rough weather',
    layers: [
      layerOf(7, 'title', 'Boats are waiting for the wind', 'medium', 'start'),
      layerOf(8, 'text', 'Next update at noon', 'medium', 'start'),
    ],
  },
];

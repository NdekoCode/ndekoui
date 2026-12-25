import {
  FACE_FEATURES,
  type ArtShape,
  type FaceFeature,
} from '@/registry/ndeko/ui/avatar-art';

export type Tab = 'style' | 'colors' | 'shape' | FaceFeature;

export const GENERAL_TABS: readonly Tab[] = ['style', 'colors', 'shape'];

export const TABS: readonly Tab[] = [...GENERAL_TABS, ...FACE_FEATURES];

export const SHAPES: readonly { shape: ArtShape; label: string }[] = [
  { shape: 'circle', label: 'Circle' },
  { shape: 'rounded', label: 'Rounded' },
  { shape: 'square', label: 'Square' },
];

export const SEEDS: readonly string[] = [
  'Juniper Vale',
  'Bram Holloway',
  'Tilda Moreau',
  'Caspian Wold',
  'Odette Farr',
  'Rune Alder',
  'Mabel Quist',
  'Ezra Lund',
  'Ophelia Dray',
  'Silas Brook',
  'Nell Harrow',
  'Tobin Marsh',
];

// NOTE: The side of the downloaded picture, in pixels.
export type FileSize = '128' | '256' | '512';

export const SIZES: readonly FileSize[] = ['128', '256', '512'];

import type { Batch } from './model';
import type { Recipe } from './picture';

export const STUDIO_NAME = 'Paperlight';

export const STARTING_CREDITS = 36;

export const IDEAS = [
  'Paper boats crossing a flooded market at dawn',
  'Three moons over a quiet observatory',
  'A quilt made of tram tickets',
  'Rooftops after the first snow',
  'Seeds drifting between two greenhouses',
  'A lighthouse drawn from memory',
];

function batchOf(
  id: number,
  prompt: string,
  recipe: Recipe,
  seeds: number[],
  savedPlaces: number[]
): Batch {
  const images = seeds.map((seed, index) => {
    const place = index + 1;
    return {
      id: id * 10 + place,
      seed,
      isSaved: savedPlaces.includes(place),
    };
  });
  return { id, prompt, recipe, images, progress: 100, parent: null };
}

export const STARTING_BATCHES: Batch[] = [
  batchOf(
    3,
    'Three moons over a quiet observatory',
    { style: 'Orbit', ratio: '1:1', palette: 2, detail: 5 },
    [31, 58, 77, 104],
    [2]
  ),
  batchOf(
    2,
    'Paper boats crossing a flooded market at dawn',
    { style: 'Cutout', ratio: '4:3', palette: 0, detail: 6 },
    [12, 45, 63, 91],
    [1, 4]
  ),
  batchOf(
    1,
    'A quilt made of tram tickets',
    { style: 'Weave', ratio: '1:1', palette: 3, detail: 5 },
    [7, 22, 39, 86],
    []
  ),
];

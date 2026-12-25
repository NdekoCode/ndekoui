import type { Dispatch, SetStateAction } from 'react';

import { IDEAS, STARTING_BATCHES, STARTING_CREDITS } from './data';
import { PALETTES, type Recipe } from './picture';

const PROGRESS_STEP = 4;

const VARIATION_COUNT = 4;

export const COUNTS = ['1', '2', '4'] as const;

export type Count = (typeof COUNTS)[number];

export const SHELVES = ['Generations', 'Collection'] as const;

export type Shelf = (typeof SHELVES)[number];

type Image = {
  id: number;
  seed: number;
  isSaved: boolean;
};

export type Batch = {
  id: number;
  prompt: string;
  recipe: Recipe;
  images: Image[];
  progress: number;
  parent: number | null;
};

export type Picture = Image & Pick<Batch, 'prompt' | 'recipe' | 'progress'>;

export type Studio = {
  shelf: Shelf;
  batches: Batch[];
  prompt: string;
  promptError: string | null;
  recipe: Recipe;
  count: Count;
  credits: number;
  open: number | null;
  isSettingsOpen: boolean;
  idea: number;
  spoken: string;
  nextSeed: number;
};

export type StudioProps = {
  studio: Studio;
  setStudio: Dispatch<SetStateAction<Studio>>;
};

export const STARTING_STUDIO: Studio = {
  shelf: 'Generations',
  batches: STARTING_BATCHES,
  prompt: '',
  promptError: null,
  recipe: { style: 'Cutout', ratio: '1:1', palette: 1, detail: 5 },
  count: '4',
  credits: STARTING_CREDITS,
  open: null,
  isSettingsOpen: false,
  idea: 0,
  spoken: '',
  nextSeed: 211,
};

export function showShelf(studio: Studio, shelf: Shelf): Studio {
  return { ...studio, shelf, open: null };
}

export function changeRecipe(studio: Studio, change: Partial<Recipe>): Studio {
  return { ...studio, recipe: { ...studio.recipe, ...change } };
}

export function changePrompt(studio: Studio, prompt: string): Studio {
  return { ...studio, prompt, promptError: null };
}

export function takeIdea(studio: Studio): Studio {
  const idea = (studio.idea + 1) % IDEAS.length;
  return { ...changePrompt(studio, IDEAS[studio.idea]), idea };
}

export function isBatchRunning(batch: Batch) {
  return batch.progress < 100;
}

export function isRunning(studio: Studio) {
  return studio.batches.some(isBatchRunning);
}

type Order = {
  prompt: string;
  recipe: Recipe;
  count: number;
  parent: number | null;
};

function start(studio: Studio, order: Order): Studio {
  const { prompt, recipe, count, parent } = order;
  if (isRunning(studio)) {
    return studio;
  }
  if (count > studio.credits) {
    return {
      ...studio,
      promptError: `${studio.credits} credits left, pick fewer pictures`,
    };
  }
  const ids = studio.batches.map((batch) => batch.id);
  const id = Math.max(0, ...ids) + 1;
  const images = Array.from({ length: count }, (_, index) => {
    const place = index + 1;
    return {
      id: id * 10 + place,
      seed: studio.nextSeed + 17 * place,
      isSaved: false,
    };
  });
  const batch: Batch = { id, prompt, recipe, images, progress: 0, parent };
  return {
    ...studio,
    batches: [batch, ...studio.batches],
    credits: studio.credits - count,
    nextSeed: studio.nextSeed + 17 * count,
    shelf: 'Generations',
    open: null,
    spoken: 'Drawing started',
  };
}

export function generate(studio: Studio): Studio {
  const prompt = studio.prompt.trim();
  if (prompt === '') {
    return { ...studio, promptError: 'Describe the picture first' };
  }
  const started = start(studio, {
    prompt,
    recipe: studio.recipe,
    count: Number(studio.count),
    parent: null,
  });
  const wasStarted = started.batches !== studio.batches;
  if (!wasStarted) {
    return started;
  }
  return { ...started, prompt: '' };
}

export function canVary(studio: Studio) {
  return !isRunning(studio) && studio.credits >= VARIATION_COUNT;
}

export function makeVariations(studio: Studio): Studio {
  const picture = openPictureOf(studio);
  if (!picture) {
    return studio;
  }
  return start(studio, {
    prompt: picture.prompt,
    recipe: picture.recipe,
    count: VARIATION_COUNT,
    parent: picture.id,
  });
}

export function beat(studio: Studio): Studio {
  const running = studio.batches.find(isBatchRunning);
  if (!running) {
    return studio;
  }
  const progress = Math.min(running.progress + PROGRESS_STEP, 100);
  const batches = studio.batches.map((batch) => {
    if (batch !== running) {
      return batch;
    }
    return { ...batch, progress };
  });
  if (progress < 100) {
    return { ...studio, batches };
  }
  return { ...studio, batches, spoken: 'Pictures are ready' };
}

export function cancel(studio: Studio): Studio {
  const running = studio.batches.find(isBatchRunning);
  if (!running) {
    return studio;
  }
  return {
    ...studio,
    batches: studio.batches.filter((batch) => batch !== running),
    credits: studio.credits + running.images.length,
    spoken: 'Drawing cancelled, credits returned',
  };
}

export function picturesOf(batch: Batch): Picture[] {
  const { prompt, recipe, progress } = batch;
  return batch.images.map((image) => ({ ...image, prompt, recipe, progress }));
}

export function savedPicturesOf(studio: Studio) {
  const pictures = studio.batches.flatMap(picturesOf);
  return pictures.filter((picture) => picture.isSaved);
}

function walkedPicturesOf(studio: Studio) {
  if (studio.shelf === 'Collection') {
    return savedPicturesOf(studio);
  }
  const done = studio.batches.filter((batch) => !isBatchRunning(batch));
  return done.flatMap(picturesOf);
}

export function openPictureOf(studio: Studio) {
  const pictures = studio.batches.flatMap(picturesOf);
  return pictures.find((picture) => picture.id === studio.open);
}

export function close(studio: Studio): Studio {
  return { ...studio, open: null, isSettingsOpen: false };
}

export function step(studio: Studio, distance: number): Studio {
  const pictures = walkedPicturesOf(studio);
  const place = pictures.findIndex((picture) => picture.id === studio.open);
  const next = pictures[place + distance];
  if (place === -1 || !next) {
    return studio;
  }
  return { ...studio, open: next.id };
}

function savedMessageOf(isSaved: boolean) {
  if (isSaved) {
    return 'Added to the collection';
  }
  return 'Removed from the collection';
}

export function toggleSaved(studio: Studio, picture: Picture): Studio {
  const isSaved = !picture.isSaved;
  const batches = studio.batches.map((batch) => {
    const images = batch.images.map((image) => {
      if (image.id !== picture.id) {
        return image;
      }
      return { ...image, isSaved };
    });
    return { ...batch, images };
  });
  return { ...studio, batches, spoken: savedMessageOf(isSaved) };
}

export function reuse(studio: Studio): Studio {
  const picture = openPictureOf(studio);
  if (!picture) {
    return studio;
  }
  return {
    ...changePrompt(studio, picture.prompt),
    recipe: picture.recipe,
    open: null,
    spoken: 'Prompt and settings copied',
  };
}

export function removeOpen(studio: Studio): Studio {
  const kept = studio.batches.map((batch) => {
    const images = batch.images.filter((image) => image.id !== studio.open);
    return { ...batch, images };
  });
  return {
    ...studio,
    batches: kept.filter((batch) => batch.images.length > 0),
    open: null,
    spoken: 'Picture deleted',
  };
}

export function batchLineOf(batch: Batch) {
  if (isBatchRunning(batch)) {
    return `Drawing, ${batch.progress}%`;
  }
  const { style, ratio, palette } = batch.recipe;
  const line = `${style}, ${PALETTES[palette].name}, ${ratio}`;
  if (batch.parent === null) {
    return line;
  }
  return `${line}, variations of picture ${batch.parent}`;
}

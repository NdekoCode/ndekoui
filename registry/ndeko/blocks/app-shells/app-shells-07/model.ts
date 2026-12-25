import type { Dispatch, SetStateAction } from 'react';

import type { Segment } from '@/registry/ndeko/ui/segments';

import { DOCKS, type Dock } from './data';

const CLOSEST = 3;

const WIDEST = 1;

const DOCK_ZOOM = 1.5;

const ZOOM_STEP = 0.5;

const NUDGE = 10;

const UNITS_PER_PIXEL = 0.12;

const MAP_WIDTH = 160;

const MAP_HEIGHT = 100;

export type Need = 'all' | 'bikes' | 'slots';

export const NEEDS: readonly Segment<Need>[] = [
  { value: 'all', label: 'All' },
  { value: 'bikes', label: 'Take' },
  { value: 'slots', label: 'Return' },
];

export type Camera = {
  x: number;
  y: number;
  zoom: number;
};

type Point = {
  x: number;
  y: number;
};

const HOME: Camera = {
  x: MAP_WIDTH / 2,
  y: MAP_HEIGHT / 2,
  zoom: WIDEST,
};

export type City = {
  docks: readonly Dock[];
  need: Need;
  query: string;
  selected: number | null;
  held: number | null;
  camera: Camera;
  grip: Point | null;
  spoken: string;
};

export type CityProps = {
  city: City;
  setCity: Dispatch<SetStateAction<City>>;
};

export const FIRST_CITY: City = {
  docks: DOCKS,
  need: 'all',
  query: '',
  selected: 1,
  held: null,
  camera: HOME,
  grip: null,
  spoken: '',
};

export function cameraTransformOf({ x, y, zoom }: Camera) {
  const left = MAP_WIDTH / 2 - x * zoom;
  const top = MAP_HEIGHT / 2 - y * zoom;
  const move = `translate(${left.toFixed(2)}px,${top.toFixed(2)}px)`;
  return `${move} scale(${zoom.toFixed(2)})`;
}

export function isClosest(camera: Camera) {
  return camera.zoom >= CLOSEST;
}

export function isWidest(camera: Camera) {
  return camera.zoom <= WIDEST;
}

function answersNeed(dock: Dock, need: Need) {
  if (need === 'all') {
    return true;
  }
  return dock[need] > 0;
}

export function shownDocksOf(city: City) {
  const wanted = city.query.trim().toLowerCase();
  return city.docks.filter((dock) => {
    const hasName = dock.name.toLowerCase().includes(wanted);
    return hasName && answersNeed(dock, city.need);
  });
}

export function dockOf(city: City, id: number | null) {
  return city.docks.find((dock) => dock.id === id);
}

export function selectDock(city: City, id: number): City {
  const dock = dockOf(city, id);
  if (!dock) {
    return city;
  }
  const zoom = Math.max(city.camera.zoom, DOCK_ZOOM);
  return { ...city, selected: id, camera: { x: dock.x, y: dock.y, zoom } };
}

function changeBikes(city: City, id: number, change: number): City {
  const docks = city.docks.map((dock) => {
    if (dock.id !== id) {
      return dock;
    }
    return { ...dock, bikes: dock.bikes + change };
  });
  return { ...city, docks };
}

export function letGo(city: City): City {
  if (city.held === null) {
    return city;
  }
  const freed = changeBikes(city, city.held, 1);
  return { ...freed, held: null, spoken: 'The bike is free again' };
}

export function holdBike(city: City, dock: Dock): City {
  const taken = changeBikes(letGo(city), dock.id, -1);
  const spoken = `One bike held at ${dock.name} for 10 minutes`;
  return { ...taken, held: dock.id, spoken };
}

function zoomBy(city: City, step: number): City {
  const wanted = city.camera.zoom + step;
  const zoom = Math.min(Math.max(wanted, WIDEST), CLOSEST);
  return { ...city, camera: { ...city.camera, zoom } };
}

export function zoomIn(city: City) {
  return zoomBy(city, ZOOM_STEP);
}

export function zoomOut(city: City) {
  return zoomBy(city, -ZOOM_STEP);
}

export function seeAll(city: City): City {
  return { ...city, camera: HOME };
}

function within(value: number, most: number) {
  return Math.min(Math.max(value, 0), most);
}

function pan(city: City, across: number, down: number): City {
  const x = within(city.camera.x + across, MAP_WIDTH);
  const y = within(city.camera.y + down, MAP_HEIGHT);
  return { ...city, camera: { ...city.camera, x, y } };
}

export const KEY_MOVES: Partial<Record<string, (city: City) => City>> = {
  ArrowLeft: (city) => pan(city, -NUDGE, 0),
  ArrowRight: (city) => pan(city, NUDGE, 0),
  ArrowUp: (city) => pan(city, 0, -NUDGE),
  ArrowDown: (city) => pan(city, 0, NUDGE),
  '+': zoomIn,
  '=': zoomIn,
  '-': zoomOut,
  '0': seeAll,
};

export function grab(city: City, grip: Point): City {
  return { ...city, grip };
}

export function drag(city: City, to: Point): City {
  if (!city.grip) {
    return city;
  }
  const units = UNITS_PER_PIXEL / city.camera.zoom;
  const across = (city.grip.x - to.x) * units;
  const down = (city.grip.y - to.y) * units;
  return { ...pan(city, across, down), grip: to };
}

export function release(city: City): City {
  if (!city.grip) {
    return city;
  }
  return { ...city, grip: null };
}

function bikesTextOf(count: number) {
  if (count === 1) {
    return '1 bike';
  }
  return `${count} bikes`;
}

function slotsTextOf(count: number) {
  if (count === 1) {
    return '1 free slot';
  }
  return `${count} free slots`;
}

export function supplyTextOf(dock: Dock) {
  const bikes = bikesTextOf(dock.bikes);
  const slots = slotsTextOf(dock.slots);
  return `${bikes}, ${slots}`;
}

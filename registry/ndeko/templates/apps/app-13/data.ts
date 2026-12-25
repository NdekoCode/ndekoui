import type { Mission, Vehicle, VehicleKind } from './model';
import type { Point } from './route';

export const SITE_NAME = 'Tarn Yard';

export type Place = {
  name: string;
  stop: Point;
  corner: Point;
  width: number;
  height: number;
};

function north(name: string, x: number): Place {
  return {
    name,
    stop: { x, y: 21 },
    corner: { x: x - 17, y: 5 },
    width: 34,
    height: 13,
  };
}

function south(name: string, x: number): Place {
  return {
    name,
    stop: { x, y: 79 },
    corner: { x: x - 17, y: 82 },
    width: 34,
    height: 13,
  };
}

function side(name: string, x: number, left: number): Place {
  return {
    name,
    stop: { x, y: 50 },
    corner: { x: left, y: 42 },
    width: 14,
    height: 16,
  };
}

export const DOCK = side('Dock', 20, 2);

export const PLACES: readonly Place[] = [
  DOCK,
  north('North store', 42),
  north('Cold room', 80),
  north('Quay', 118),
  south('Packing', 42),
  south('Workshop', 80),
  south('Returns', 118),
  side('Gate', 140, 144),
];

export const ROADS = 'M20 50H140M42 21V79M80 21V79M118 21V79';

function vehicle(
  id: number,
  name: string,
  kind: VehicleKind,
  x: number,
  y: number,
  battery: number
): Vehicle {
  return {
    id,
    name,
    kind,
    place: { x, y },
    battery,
    status: 'idle',
    mission: null,
    path: [],
  };
}

export const STARTING_VEHICLES: readonly Vehicle[] = [
  vehicle(1, 'Juniper', 'carrier', 42, 32, 78),
  vehicle(2, 'Sorrel', 'tug', 96, 50, 63),
  vehicle(3, 'Bracken', 'carrier', 118, 70, 25.6),
  vehicle(4, 'Yarrow', 'scout', 80, 40, 91),
  vehicle(5, 'Teasel', 'tug', 80, 79, 55),
  { ...vehicle(6, 'Fennel', 'tug', 20, 50, 41), status: 'charging' },
  vehicle(7, 'Clover', 'scout', 140, 50, 87),
];

function mission(id: number, cargo: string, from: number, to: number): Mission {
  return { id, cargo, from, to, state: 'waiting', vehicle: null };
}

export const STARTING_MISSIONS: readonly Mission[] = [
  mission(301, 'Rope drums', 1, 3),
  mission(302, 'Fish crates', 3, 2),
  mission(303, 'Empty pallets', 6, 4),
  mission(304, 'Pump parts', 5, 7),
  mission(305, 'Label rolls', 1, 4),
  mission(306, 'Ice packs', 2, 7),
];

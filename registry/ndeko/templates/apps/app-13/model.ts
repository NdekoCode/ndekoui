import type { Dispatch, SetStateAction } from 'react';

import { DOCK, PLACES, STARTING_MISSIONS, STARTING_VEHICLES } from './data';
import { lengthOf, pathBetween, travel, type Point } from './route';

const DRAIN = 0.1;

const CHARGE = 0.6;

const LOW_BATTERY = 20;

const EMPTY_BATTERY = 8;

const READY_BATTERY = 25;

const FIRST_TICKS = 8;

export type VehicleKind = 'carrier' | 'tug' | 'scout';

export const KIND_LABELS: Record<VehicleKind, string> = {
  carrier: 'Carrier',
  tug: 'Tug',
  scout: 'Scout',
};

const PACES: Record<VehicleKind, number> = {
  carrier: 1.3,
  tug: 1,
  scout: 1.9,
};

export type VehicleStatus =
  'working' | 'idle' | 'returning' | 'charging' | 'held' | 'blocked';

export const STATUS_LABELS: Record<VehicleStatus, string> = {
  working: 'On a mission',
  idle: 'Ready',
  returning: 'Returning',
  charging: 'Charging',
  held: 'Held',
  blocked: 'Blocked',
};

export type MissionState = 'waiting' | 'to-pickup' | 'to-drop' | 'done';

const STATE_ORDER: Record<MissionState, number> = {
  waiting: 0,
  'to-pickup': 1,
  'to-drop': 1,
  done: 2,
};

export type Panel = 'fleet' | 'missions' | 'alerts';

export type FleetFilter = 'All' | 'Moving' | 'Ready' | 'Check';

export const FILTERS: readonly FleetFilter[] = [
  'All',
  'Moving',
  'Ready',
  'Check',
];

export type Vehicle = {
  id: number;
  name: string;
  kind: VehicleKind;
  place: Point;
  battery: number;
  status: VehicleStatus;
  mission: number | null;
  path: readonly Point[];
};

export type Mission = {
  id: number;
  cargo: string;
  // NOTE: Positions in `PLACES`.
  from: number;
  to: number;
  state: MissionState;
  vehicle: number | null;
};

export type Alert = {
  id: number;
  vehicle: number;
  text: string;
  isRead: boolean;
};

export type Plan = {
  cargo: string;
  from: number;
  to: number;
  error: string | null;
};

export type Fleet = {
  vehicles: readonly Vehicle[];
  missions: readonly Mission[];
  alerts: readonly Alert[];
  panel: Panel;
  filter: FleetFilter;
  query: string;
  selected: number | null;
  isRunning: boolean;
  plan: Plan | null;
  spoken: string;
};

export type FleetProps = {
  fleet: Fleet;
  setFleet: Dispatch<SetStateAction<Fleet>>;
};

const NEW_PLAN: Plan = { cargo: '', from: 1, to: 7, error: null };

export function isMoving(vehicle: Vehicle) {
  return vehicle.status === 'working' || vehicle.status === 'returning';
}

export function isStopped(vehicle: Vehicle) {
  return vehicle.status === 'held' || vehicle.status === 'blocked';
}

export function isDocked(vehicle: Vehicle) {
  return vehicle.status === 'returning' || vehicle.status === 'charging';
}

export function isReady(vehicle: Vehicle) {
  const isFree = vehicle.status === 'idle' || vehicle.status === 'charging';
  return isFree && vehicle.battery >= READY_BATTERY;
}

function needsAttention(vehicle: Vehicle) {
  const isUnderLow = vehicle.battery < LOW_BATTERY;
  const isLow = isUnderLow && vehicle.status !== 'charging';
  return isLow || isStopped(vehicle);
}

const FILTER_KEEPS: Record<FleetFilter, (vehicle: Vehicle) => boolean> = {
  All: () => true,
  Moving: isMoving,
  Ready: isReady,
  Check: needsAttention,
};

export function percentOf(vehicle: Vehicle) {
  return Math.round(vehicle.battery);
}

function vehicleOf(fleet: Fleet, id: number | null) {
  return fleet.vehicles.find((vehicle) => vehicle.id === id);
}

function missionOf(fleet: Fleet, id: number | null) {
  return fleet.missions.find((mission) => mission.id === id);
}

export function nameOf(fleet: Fleet, id: number) {
  return vehicleOf(fleet, id)?.name ?? 'Unknown';
}

function patchVehicle(
  fleet: Fleet,
  id: number,
  patch: Partial<Vehicle>
): Fleet {
  const vehicles = fleet.vehicles.map((vehicle) => {
    if (vehicle.id !== id) {
      return vehicle;
    }
    return { ...vehicle, ...patch };
  });
  return { ...fleet, vehicles };
}

function patchMission(
  fleet: Fleet,
  id: number,
  patch: Partial<Mission>
): Fleet {
  const missions = fleet.missions.map((mission) => {
    if (mission.id !== id) {
      return mission;
    }
    return { ...mission, ...patch };
  });
  return { ...fleet, missions };
}

function nextIdOf(items: readonly { id: number }[], floor: number) {
  const ids = items.map((item) => item.id);
  return Math.max(floor, ...ids) + 1;
}

function withAlert(fleet: Fleet, vehicle: number, text: string): Fleet {
  const id = nextIdOf(fleet.alerts, 0);
  const alert = { id, vehicle, text, isRead: false };
  return {
    ...fleet,
    alerts: [alert, ...fleet.alerts],
    spoken: `${nameOf(fleet, vehicle)}: ${text}`,
  };
}

function charged(fleet: Fleet, vehicle: Vehicle) {
  const battery = Math.min(vehicle.battery + CHARGE, 100);
  if (battery >= 100) {
    return patchVehicle(fleet, vehicle.id, { battery, status: 'idle' });
  }
  return patchVehicle(fleet, vehicle.id, { battery });
}

function arrived(fleet: Fleet, vehicle: Vehicle) {
  const { id, name } = vehicle;
  if (vehicle.mission === null) {
    return patchVehicle(fleet, id, { status: 'charging' });
  }
  const mission = missionOf(fleet, vehicle.mission);
  if (!mission) {
    return fleet;
  }
  if (mission.state === 'to-pickup') {
    const path = pathBetween(vehicle.place, PLACES[mission.to].stop);
    const loaded = patchMission(fleet, mission.id, { state: 'to-drop' });
    return patchVehicle(loaded, id, { path });
  }
  const delivered = patchMission(fleet, mission.id, { state: 'done' });
  const freed = patchVehicle(delivered, id, { mission: null, status: 'idle' });
  return { ...freed, spoken: `${name} delivered ${mission.cargo}` };
}

function driven(fleet: Fleet, vehicle: Vehicle) {
  const { id, battery: before } = vehicle;
  const battery = Math.max(before - DRAIN, 1);
  const trip = travel(vehicle.place, vehicle.path, PACES[vehicle.kind]);
  const moved = { ...vehicle, battery, place: trip.place, path: trip.path };
  const isNewlyLow = before >= LOW_BATTERY && battery < LOW_BATTERY;
  const isWorking = vehicle.status === 'working';
  const isEmpty = battery < EMPTY_BATTERY;
  let next = patchVehicle(fleet, id, moved);
  if (isNewlyLow) {
    next = withAlert(next, id, 'Battery is under 20%');
  }
  if (isWorking && isEmpty) {
    next = withRecall(next, id);
    return withAlert(next, id, 'Battery too low, mission handed back');
  }
  if (moved.path.length === 0) {
    return arrived(next, moved);
  }
  return next;
}

function tickVehicle(fleet: Fleet, id: number) {
  const vehicle = vehicleOf(fleet, id);
  if (!vehicle) {
    return fleet;
  }
  if (vehicle.status === 'charging') {
    return charged(fleet, vehicle);
  }
  if (!isMoving(vehicle)) {
    return fleet;
  }
  return driven(fleet, vehicle);
}

export function withTick(fleet: Fleet) {
  let next = fleet;
  for (const { id } of fleet.vehicles) {
    next = tickVehicle(next, id);
  }
  return next;
}

export function withSend(
  fleet: Fleet,
  vehicleId: number,
  missionId: number
): Fleet {
  const vehicle = vehicleOf(fleet, vehicleId);
  const mission = missionOf(fleet, missionId);
  if (!vehicle || !isReady(vehicle)) {
    return fleet;
  }
  if (mission?.state !== 'waiting') {
    return fleet;
  }
  const taken = patchMission(fleet, missionId, {
    state: 'to-pickup',
    vehicle: vehicleId,
  });
  const sent = patchVehicle(taken, vehicleId, {
    mission: missionId,
    status: 'working',
    path: pathBetween(vehicle.place, PLACES[mission.from].stop),
  });
  return { ...sent, spoken: `${vehicle.name} sent for ${mission.cargo}` };
}

function wayOf(vehicle: Vehicle, stop: Point) {
  const path = pathBetween(vehicle.place, stop);
  return lengthOf(vehicle.place, path);
}

function nearestReadyOf(fleet: Fleet, stop: Point) {
  let nearest: Vehicle | null = null;
  let shortest = Infinity;
  for (const vehicle of fleet.vehicles.filter(isReady)) {
    const way = wayOf(vehicle, stop);
    if (way < shortest) {
      nearest = vehicle;
      shortest = way;
    }
  }
  return nearest;
}

export function withNearestSent(fleet: Fleet, missionId: number): Fleet {
  const mission = missionOf(fleet, missionId);
  if (!mission) {
    return fleet;
  }
  const vehicle = nearestReadyOf(fleet, PLACES[mission.from].stop);
  if (!vehicle) {
    return fleet;
  }
  const sent = withSend(fleet, vehicle.id, missionId);
  return { ...sent, selected: vehicle.id };
}

export function withRecall(fleet: Fleet, id: number): Fleet {
  const vehicle = vehicleOf(fleet, id);
  if (!vehicle) {
    return fleet;
  }
  const missions = fleet.missions.map((mission): Mission => {
    const isCarried = mission.state !== 'done' && mission.vehicle === id;
    if (!isCarried) {
      return mission;
    }
    return { ...mission, state: 'waiting', vehicle: null };
  });
  const handedBack = { ...fleet, missions };
  const recalled = patchVehicle(handedBack, id, {
    mission: null,
    status: 'returning',
    path: pathBetween(vehicle.place, DOCK.stop),
  });
  return { ...recalled, spoken: `${vehicle.name} is returning to the dock` };
}

export function withHold(fleet: Fleet, id: number): Fleet {
  const held = patchVehicle(fleet, id, { status: 'held' });
  return { ...held, spoken: `${nameOf(fleet, id)} is held` };
}

function resumedStatusOf(vehicle: Vehicle): VehicleStatus {
  if (vehicle.mission !== null) {
    return 'working';
  }
  if (vehicle.path.length === 0) {
    return 'idle';
  }
  return 'returning';
}

export function withResume(fleet: Fleet, id: number): Fleet {
  const vehicle = vehicleOf(fleet, id);
  if (!vehicle) {
    return fleet;
  }
  const alerts = fleet.alerts.map((alert) => {
    if (alert.vehicle !== id) {
      return alert;
    }
    return { ...alert, isRead: true };
  });
  const resumed = patchVehicle(fleet, id, { status: resumedStatusOf(vehicle) });
  return { ...resumed, alerts, spoken: `${vehicle.name} is moving again` };
}

export function withAcknowledged(fleet: Fleet, id: number): Fleet {
  const alerts = fleet.alerts.map((alert) => {
    if (alert.id !== id) {
      return alert;
    }
    return { ...alert, isRead: true };
  });
  return { ...fleet, alerts };
}

export function shownVehiclesOf(fleet: Fleet) {
  const query = fleet.query.trim().toLowerCase();
  const keeps = FILTER_KEEPS[fleet.filter];
  return fleet.vehicles.filter((vehicle) => {
    const isNamed = vehicle.name.toLowerCase().includes(query);
    return isNamed && keeps(vehicle);
  });
}

export function vehicleLineOf(fleet: Fleet, vehicle: Vehicle) {
  const mission = missionOf(fleet, vehicle.mission);
  if (!mission) {
    return KIND_LABELS[vehicle.kind];
  }
  if (mission.state === 'to-pickup') {
    return `${mission.cargo}, to ${PLACES[mission.from].name}`;
  }
  return `${mission.cargo}, to ${PLACES[mission.to].name}`;
}

export function selectedOf(fleet: Fleet) {
  return vehicleOf(fleet, fleet.selected);
}

export function cargoOf(fleet: Fleet, vehicle: Vehicle) {
  return missionOf(fleet, vehicle.mission)?.cargo ?? 'None';
}

export function withStep(fleet: Fleet, step: number): Fleet {
  const ids = shownVehiclesOf(fleet).map((vehicle) => vehicle.id);
  if (ids.length === 0) {
    return fleet;
  }
  const place = ids.findIndex((id) => id === fleet.selected);
  if (place < 0) {
    return { ...fleet, selected: ids[0] };
  }
  const last = ids.length - 1;
  const next = Math.min(Math.max(place + step, 0), last);
  return { ...fleet, selected: ids[next] };
}

export function sortedMissionsOf(fleet: Fleet) {
  return fleet.missions.toSorted(
    (first, second) => STATE_ORDER[first.state] - STATE_ORDER[second.state]
  );
}

export function waitingMissionsOf(fleet: Fleet) {
  return fleet.missions.filter((mission) => mission.state === 'waiting');
}

export function routeLabelOf(mission: Mission) {
  const from = PLACES[mission.from].name;
  const to = PLACES[mission.to].name;
  return `${from} to ${to}`;
}

export function missionLineOf(fleet: Fleet, mission: Mission) {
  if (mission.state === 'waiting' || mission.vehicle === null) {
    return 'Waiting for a vehicle';
  }
  const name = nameOf(fleet, mission.vehicle);
  if (mission.state === 'to-pickup') {
    return `${name}, on the way to load`;
  }
  if (mission.state === 'to-drop') {
    return `${name}, loaded`;
  }
  return `Delivered by ${name}`;
}

export function withNewPlan(fleet: Fleet): Fleet {
  return { ...fleet, plan: NEW_PLAN };
}

export function withoutPlan(fleet: Fleet): Fleet {
  return { ...fleet, plan: null };
}

export function withPlanChange(fleet: Fleet, change: Partial<Plan>): Fleet {
  if (!fleet.plan) {
    return fleet;
  }
  const plan = { ...fleet.plan, ...change, error: null };
  return { ...fleet, plan };
}

function planErrorOf(cargo: string, plan: Plan) {
  if (cargo === '') {
    return 'Say what has to be carried';
  }
  if (plan.from === plan.to) {
    return 'Pick two different places';
  }
  return null;
}

export function withPlanSaved(fleet: Fleet): Fleet {
  const { plan } = fleet;
  if (!plan) {
    return fleet;
  }
  const cargo = plan.cargo.trim();
  const error = planErrorOf(cargo, plan);
  if (error) {
    return { ...fleet, plan: { ...plan, error } };
  }
  const mission: Mission = {
    id: nextIdOf(fleet.missions, 300),
    cargo,
    from: plan.from,
    to: plan.to,
    state: 'waiting',
    vehicle: null,
  };
  return {
    ...fleet,
    missions: [...fleet.missions, mission],
    plan: null,
    spoken: 'Mission added',
  };
}

export function withEscape(fleet: Fleet): Fleet {
  if (fleet.plan) {
    return withoutPlan(fleet);
  }
  return { ...fleet, selected: null };
}

function firstFleet(): Fleet {
  let fleet: Fleet = {
    vehicles: STARTING_VEHICLES,
    missions: STARTING_MISSIONS,
    alerts: [],
    panel: 'fleet',
    filter: 'All',
    query: '',
    selected: null,
    isRunning: true,
    plan: null,
    spoken: '',
  };
  fleet = withSend(fleet, 1, 301);
  fleet = withSend(fleet, 2, 302);
  fleet = withSend(fleet, 3, 303);
  fleet = withSend(fleet, 4, 304);
  for (let tick = 0; tick < FIRST_TICKS; tick += 1) {
    fleet = withTick(fleet);
  }
  fleet = patchVehicle(fleet, 2, { status: 'blocked' });
  fleet = withAlert(fleet, 2, 'Something is lying on the road ahead');
  return { ...fleet, spoken: '' };
}

export const FIRST_FLEET = firstFleet();

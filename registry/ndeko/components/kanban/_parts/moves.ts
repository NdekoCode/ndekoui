import {
  closestCenter,
  closestCorners,
  pointerWithin,
  type Active,
  type CollisionDetection,
  type DroppableContainer,
  type Over,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';

type CollisionArgs = Parameters<CollisionDetection>[0];

export type Zone = {
  id: string;
  cards: string[];
};

function zoneNamed(zones: Zone[], id: string) {
  return zones.find((zone) => zone.id === id);
}

export function zoneHolding(zones: Zone[], card: string) {
  return zones.find((zone) => zone.cards.includes(card));
}

export function zoneAimed(zones: Zone[], over: string) {
  return zoneNamed(zones, over) ?? zoneHolding(zones, over);
}

export function cardsIn(zones: Zone[], id: string) {
  return zoneNamed(zones, id)?.cards ?? [];
}

function withCards(zones: Zone[], id: string, cards: string[]) {
  return zones.map((zone) => {
    if (zone.id !== id) {
      return zone;
    }
    return { ...zone, cards };
  });
}

export function withoutCard(zones: Zone[], card: string) {
  return zones.map((zone) => ({
    ...zone,
    cards: zone.cards.filter((listed) => listed !== card),
  }));
}

export function sentTo(zones: Zone[], card: string, id: string) {
  const next = withoutCard(zones, card);
  return withCards(next, id, [...cardsIn(next, id), card]);
}

export function holdsSameCards(zones: Zone[], others: Zone[]) {
  const places = zones.map((zone) => zone.cards);
  const otherPlaces = others.map((zone) => zone.cards);
  return JSON.stringify(places) === JSON.stringify(otherPlaces);
}

function isAtCorner(args: CollisionArgs, container: DroppableContainer) {
  const rect = args.droppableRects.get(container.id);
  if (!rect) {
    return false;
  }
  const across = Math.abs(rect.left - args.collisionRect.left);
  const down = Math.abs(rect.top - args.collisionRect.top);
  return across < 1 && down < 1;
}

function collisionByKeys(args: CollisionArgs) {
  const reached = args.droppableContainers.find((container) =>
    isAtCorner(args, container)
  );
  if (!reached) {
    return closestCorners(args);
  }
  return [{ id: reached.id }];
}

export function detectCollision(args: CollisionArgs, zones: Zone[]) {
  if (!args.pointerCoordinates) {
    return collisionByKeys(args);
  }
  const hits = pointerWithin(args);
  const zoneHit = hits.find((hit) => zoneNamed(zones, String(hit.id)));
  if (!zoneHit) {
    return hits;
  }
  const cards = cardsIn(zones, String(zoneHit.id));
  const inside = args.droppableContainers.filter((container) =>
    cards.includes(String(container.id))
  );
  if (inside.length === 0) {
    return [zoneHit];
  }
  return closestCenter({ ...args, droppableContainers: inside });
}

function isBelow(active: Active, over: Over) {
  const lifted = active.rect.current.translated;
  if (!lifted) {
    return false;
  }
  const half = over.rect.height / 2;
  const middle = over.rect.top + half;
  return lifted.top > middle;
}

export function carriedAcross(zones: Zone[], active: Active, over: Over) {
  const card = String(active.id);
  const from = zoneHolding(zones, card);
  const to = zoneAimed(zones, String(over.id));
  if (!from || !to) {
    return zones;
  }
  if (from.id === to.id) {
    return zones;
  }
  const place = to.cards.indexOf(String(over.id));
  let insertAt = to.cards.length;
  if (place >= 0) {
    insertAt = place;
    if (isBelow(active, over)) {
      insertAt = place + 1;
    }
  }
  const cards = to.cards.toSpliced(insertAt, 0, card);
  return withCards(withoutCard(zones, card), to.id, cards);
}

export function reordered(zones: Zone[], card: string, over: string) {
  const zone = zoneHolding(zones, card);
  if (!zone) {
    return zones;
  }
  const newPlace = zone.cards.indexOf(over);
  if (newPlace < 0) {
    return zones;
  }
  const oldPlace = zone.cards.indexOf(card);
  return withCards(zones, zone.id, arrayMove(zone.cards, oldPlace, newPlace));
}

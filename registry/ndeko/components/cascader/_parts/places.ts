export type Place = {
  name: string;
  inside: readonly Place[];
};

/** The position of a place at each level, from the region down. */
export type Path = readonly number[];

function leaf(name: string): Place {
  return { name, inside: [] };
}

export const PLACES: readonly Place[] = [
  {
    name: 'Coast',
    inside: [
      {
        name: 'Harbor Row',
        inside: [leaf('Cold store'), leaf('Front shop'), leaf('Loading dock')],
      },
      {
        name: 'Saltmarsh',
        inside: [leaf('Market stall'), leaf('Smokehouse')],
      },
      leaf('Lighthouse kiosk'),
    ],
  },
  {
    name: 'Hills',
    inside: [
      {
        name: 'Pinecrest',
        inside: [leaf('School kitchen'), leaf('Orchard'), leaf('Jam room')],
      },
      {
        name: 'Windmill Yard',
        inside: [leaf('Grain loft'), leaf('Mill floor')],
      },
    ],
  },
  {
    name: 'River',
    inside: [
      {
        name: 'Mill Bridge',
        inside: [leaf('Bakehouse'), leaf('Boat landing'), leaf('Tea room')],
      },
      leaf('Lock house'),
    ],
  },
  {
    name: 'Town',
    inside: [leaf('Station kiosk'), leaf('Town hall cafe')],
  },
];

export function placesAt(path: Path) {
  let places = PLACES;
  for (const index of path) {
    places = places[index]?.inside ?? [];
  }
  return places;
}

export function placeAt(path: Path): Place | undefined {
  const last = path.at(-1);
  if (last === undefined) {
    return undefined;
  }
  const siblings = placesAt(path.slice(0, -1));
  return siblings[last];
}

export function nameAt(path: Path) {
  return placeAt(path)?.name ?? '';
}

export function isLeaf(path: Path) {
  return placeAt(path)?.inside.length === 0;
}

export function namesOf(path: Path) {
  return path.map((_, index) => nameAt(path.slice(0, index + 1)));
}

export function textOf(path: Path) {
  return namesOf(path).join(' / ');
}

export function childOf(path: Path, index: number): Path {
  return [...path, index];
}

export function childrenOf(path: Path) {
  return placesAt(path).map((_, index) => childOf(path, index));
}

export function leavesUnder(path: Path): Path[] {
  if (isLeaf(path)) {
    return [path];
  }
  return childrenOf(path).flatMap(leavesUnder);
}

export function keyOf(path: Path) {
  return path.join('-');
}

export function isSamePath(path: Path, other: Path) {
  return keyOf(path) === keyOf(other);
}

export function startsWith(path: Path, parent: Path) {
  return parent.every((step, index) => path[index] === step);
}

export function columnsOf(path: Path) {
  const parents: Path[] = [
    [],
    ...path.map((_, index) => path.slice(0, index + 1)),
  ];
  return parents.filter((parent) => placesAt(parent).length > 0);
}

function firstMoveOf(key: string): Path | null {
  if (key === 'ArrowDown' || key === 'ArrowRight') {
    return [0];
  }
  return null;
}

export function movedPath(path: Path, key: string): Path | null {
  const last = path.at(-1);
  if (last === undefined) {
    return firstMoveOf(key);
  }
  const parent = path.slice(0, -1);
  const count = placesAt(parent).length;
  switch (key) {
    case 'ArrowDown':
      return childOf(parent, (last + 1) % count);
    case 'ArrowUp':
      return childOf(parent, (last + count - 1) % count);
    case 'ArrowRight':
      if (isLeaf(path)) {
        return null;
      }
      return childOf(path, 0);
    case 'ArrowLeft':
      if (parent.length === 0) {
        return null;
      }
      return parent;
    case 'Home':
      return childOf(parent, 0);
    case 'End':
      return childOf(parent, count - 1);
    default:
      return null;
  }
}

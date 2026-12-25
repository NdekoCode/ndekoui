import { ARRIVALS, FIRST_ITEMS, HOME, STORAGE_KB } from './data';

const STEP_SHARE = 0.04;

export type Kind =
  'folder' | 'image' | 'document' | 'sheet' | 'audio' | 'video';

export type Place = number | 'starred';

export type Look = 'grid' | 'list';

export type Order = 'name' | 'kind' | 'largest';

export type FileItem = {
  id: number;
  parent: number;
  name: string;
  kind: Kind;
  size: number;
  changed: string;
  excerpt: string;
  isStarred: boolean;
};

export type Upload = {
  id: number;
  parent: number;
  name: string;
  kind: Kind;
  size: number;
  share: number;
};

export type Cabinet = {
  items: FileItem[];
  place: Place;
  look: Look;
  order: Order;
  query: string;
  selected: number[];
  renaming: number | null;
  isMoving: boolean;
  moving: number[];
  uploads: Upload[];
  isNavOpen: boolean;
  isPreviewOpen: boolean;
  message: string;
  nextId: number;
};

export const STORED_KINDS: Kind[] = [
  'video',
  'audio',
  'image',
  'document',
  'sheet',
];

export const KIND_NAME: Record<Kind, string> = {
  folder: 'Folder',
  image: 'Picture',
  document: 'Document',
  sheet: 'Spreadsheet',
  audio: 'Sound',
  video: 'Video',
};

export const KIND_COLOR: Record<Kind, string> = {
  folder: 'var(--primary)',
  video: 'var(--series-1)',
  audio: 'var(--series-2)',
  image: 'var(--series-3)',
  document: 'var(--series-4)',
  sheet: 'var(--series-5)',
};

export function sizeWordsOf(size: number) {
  const megabytes = size / 1000;
  if (size < 1000) {
    return `${size} KB`;
  }
  if (megabytes < 1000) {
    return `${megabytes.toFixed(1)} MB`;
  }
  const gigabytes = megabytes / 1000;
  return `${gigabytes.toFixed(2)} GB`;
}

export const FIRST_CABINET: Cabinet = {
  items: FIRST_ITEMS,
  place: 1,
  look: 'grid',
  order: 'name',
  query: '',
  selected: [20],
  renaming: null,
  isMoving: false,
  moving: [],
  uploads: [],
  isNavOpen: false,
  isPreviewOpen: false,
  message: '',
  nextId: 200,
};

export function itemOf(cabinet: Cabinet, id: number) {
  return cabinet.items.find((item) => item.id === id);
}

export function onlySelectedOf(cabinet: Cabinet) {
  const [id, ...others] = cabinet.selected;
  if (others.length > 0) {
    return undefined;
  }
  return itemOf(cabinet, id);
}

function folderOf(cabinet: Cabinet) {
  if (cabinet.place === 'starred') {
    return HOME;
  }
  return cabinet.place;
}

export function nameOf(cabinet: Cabinet, folder: number) {
  return itemOf(cabinet, folder)?.name ?? 'My files';
}

export function titleOf(cabinet: Cabinet) {
  const query = cabinet.query.trim();
  if (query !== '') {
    return `Results for ${query}`;
  }
  if (cabinet.place === 'starred') {
    return 'Starred';
  }
  return nameOf(cabinet, cabinet.place);
}

function parentOf(cabinet: Cabinet, id: number) {
  return itemOf(cabinet, id)?.parent ?? HOME;
}

export function trailOf(cabinet: Cabinet) {
  const trail: number[] = [];
  let folder = folderOf(cabinet);
  while (folder !== HOME) {
    trail.push(folder);
    folder = parentOf(cabinet, folder);
  }
  trail.push(HOME);
  return trail.reverse();
}

function byName(first: FileItem, second: FileItem) {
  return first.name.localeCompare(second.name, 'en');
}

function byKind(first: FileItem, second: FileItem) {
  const firstKind = KIND_NAME[first.kind];
  return firstKind.localeCompare(KIND_NAME[second.kind], 'en');
}

function isFolder(item: FileItem) {
  return item.kind === 'folder';
}

function isListed(cabinet: Cabinet, item: FileItem) {
  const query = cabinet.query.trim().toLowerCase();
  if (query !== '') {
    return item.name.toLowerCase().includes(query);
  }
  if (cabinet.place === 'starred') {
    return item.isStarred;
  }
  return item.parent === cabinet.place;
}

export function shownOf(cabinet: Cabinet) {
  const items = cabinet.items.filter((item) => isListed(cabinet, item));
  items.sort(byName);
  if (cabinet.order === 'kind') {
    items.sort(byKind);
  }
  if (cabinet.order === 'largest') {
    items.sort((first, second) => {
      const firstWeight = weightOf(cabinet, first);
      return weightOf(cabinet, second) - firstWeight;
    });
  }
  const folders = items.filter(isFolder);
  const files = items.filter((item) => !isFolder(item));
  return [...folders, ...files];
}

type Branch = {
  id: number;
  depth: number;
};

function branchesIn(cabinet: Cabinet, parent: number, depth: number): Branch[] {
  const inside = cabinet.items.filter((item) => item.parent === parent);
  const folders = inside.filter(isFolder);
  folders.sort(byName);
  return folders.flatMap((folder) => [
    { id: folder.id, depth },
    ...branchesIn(cabinet, folder.id, depth + 1),
  ]);
}

export function foldersOf(cabinet: Cabinet) {
  return branchesIn(cabinet, HOME, 0);
}

export function countIn(cabinet: Cabinet, folder: number) {
  return cabinet.items.filter((item) => item.parent === folder).length;
}

function isInside(cabinet: Cabinet, id: number, folder: number) {
  let current = id;
  while (current !== HOME) {
    if (current === folder) {
      return true;
    }
    current = parentOf(cabinet, current);
  }
  return false;
}

function sizeOf(items: FileItem[]) {
  let size = 0;
  for (const item of items) {
    size += item.size;
  }
  return size;
}

export function weightOf(cabinet: Cabinet, item: FileItem) {
  if (!isFolder(item)) {
    return item.size;
  }
  const inside = cabinet.items.filter((other) =>
    isInside(cabinet, other.id, item.id)
  );
  return sizeOf(inside);
}

export function selectedWeightOf(cabinet: Cabinet) {
  let weight = 0;
  for (const id of cabinet.selected) {
    const item = itemOf(cabinet, id);
    if (item) {
      weight += weightOf(cabinet, item);
    }
  }
  return weight;
}

export function usedBy(cabinet: Cabinet, kind: Kind) {
  const items = cabinet.items.filter((item) => item.kind === kind);
  return sizeOf(items);
}

export function usedOf(cabinet: Cabinet) {
  return sizeOf(cabinet.items);
}

export function percentOf(cabinet: Cabinet, kind: Kind) {
  const share = usedBy(cabinet, kind) / STORAGE_KB;
  return share * 100;
}

export function goTo(cabinet: Cabinet, place: Place): Cabinet {
  const next: Cabinet = {
    ...cabinet,
    place,
    query: '',
    selected: [],
    renaming: null,
    isNavOpen: false,
    isPreviewOpen: false,
  };
  return { ...next, message: `${titleOf(next)} opened` };
}

export function goUp(cabinet: Cabinet) {
  const current = itemOf(cabinet, folderOf(cabinet));
  if (!current) {
    return cabinet;
  }
  return goTo(cabinet, current.parent);
}

export function search(cabinet: Cabinet, query: string): Cabinet {
  return { ...cabinet, query, selected: [], renaming: null };
}

export function select(cabinet: Cabinet, id: number, adds: boolean): Cabinet {
  const { selected } = cabinet;
  if (!adds) {
    return { ...cabinet, selected: [id] };
  }
  if (selected.includes(id)) {
    const others = selected.filter((other) => other !== id);
    return { ...cabinet, selected: others };
  }
  return { ...cabinet, selected: [...selected, id] };
}

export function selectAll(cabinet: Cabinet): Cabinet {
  const selected = shownOf(cabinet).map((item) => item.id);
  return { ...cabinet, selected };
}

export function clearSelection(cabinet: Cabinet): Cabinet {
  return { ...cabinet, selected: [], isPreviewOpen: false };
}

export function neighbourOf(cabinet: Cabinet, by: number) {
  const ids = shownOf(cabinet).map((item) => item.id);
  const last = ids.length - 1;
  const current = cabinet.selected.at(-1);
  const place = ids.findIndex((id) => id === current);
  if (place === -1) {
    return ids[0];
  }
  const next = Math.min(Math.max(place + by, 0), last);
  return ids[next];
}

export function open(cabinet: Cabinet, id: number): Cabinet {
  const item = itemOf(cabinet, id);
  if (item?.kind === 'folder') {
    return goTo(cabinet, id);
  }
  return { ...cabinet, selected: [id], isPreviewOpen: true };
}

function freeNameOf(items: FileItem[], folder: number, name: string) {
  const neighbours = items.filter((item) => item.parent === folder);
  const taken = new Set(neighbours.map((item) => item.name));
  const dot = name.lastIndexOf('.');
  const hasEnding = dot !== -1;
  let stem = name;
  let ending = '';
  if (hasEnding) {
    stem = name.slice(0, dot);
    ending = name.slice(dot);
  }
  let freeName = name;
  let number = 2;
  while (taken.has(freeName)) {
    freeName = `${stem} ${number}${ending}`;
    number += 1;
  }
  return freeName;
}

export function addFolder(cabinet: Cabinet): Cabinet {
  const parent = folderOf(cabinet);
  const id = cabinet.nextId;
  const folder: FileItem = {
    id,
    parent,
    name: freeNameOf(cabinet.items, parent, 'New folder'),
    kind: 'folder',
    size: 0,
    changed: 'Just now',
    excerpt: '',
    isStarred: false,
  };
  return {
    ...cabinet,
    items: [...cabinet.items, folder],
    place: parent,
    query: '',
    selected: [id],
    renaming: id,
    message: 'Folder created',
    nextId: id + 1,
  };
}

export function nameProblemOf(cabinet: Cabinet, id: number, typed: string) {
  const name = typed.trim().toLowerCase();
  if (name === '') {
    return 'Type a name';
  }
  const parent = itemOf(cabinet, id)?.parent;
  const isTaken = cabinet.items.some((item) => {
    const isNeighbour = item.parent === parent && item.id !== id;
    return isNeighbour && item.name.toLowerCase() === name;
  });
  if (isTaken) {
    return 'That name is taken here';
  }
  return null;
}

export function startRenaming(cabinet: Cabinet, id: number): Cabinet {
  return { ...cabinet, selected: [id], renaming: id, isPreviewOpen: false };
}

export function stopRenaming(cabinet: Cabinet): Cabinet {
  return { ...cabinet, renaming: null };
}

function withItem(items: FileItem[], changed: FileItem) {
  return items.map((item) => {
    if (item.id === changed.id) {
      return changed;
    }
    return item;
  });
}

export function rename(cabinet: Cabinet, id: number, typed: string): Cabinet {
  const item = itemOf(cabinet, id);
  const isRenaming = cabinet.renaming === id;
  if (!item || !isRenaming) {
    return cabinet;
  }
  const problem = nameProblemOf(cabinet, id, typed);
  if (problem !== null) {
    return stopRenaming(cabinet);
  }
  const renamed = { ...item, name: typed.trim(), changed: 'Just now' };
  const items = withItem(cabinet.items, renamed);
  return { ...cabinet, items, renaming: null };
}

export function toggleStar(cabinet: Cabinet, id: number): Cabinet {
  const item = itemOf(cabinet, id);
  if (!item) {
    return cabinet;
  }
  const changed = { ...item, isStarred: !item.isStarred };
  return { ...cabinet, items: withItem(cabinet.items, changed) };
}

export function startMoving(cabinet: Cabinet, ids: number[]): Cabinet {
  return {
    ...cabinet,
    selected: ids,
    moving: ids,
    isMoving: ids.length > 0,
  };
}

export function movedTo(cabinet: Cabinet, folder: number) {
  const isBlocked = cabinet.moving.some((id) => isInside(cabinet, folder, id));
  if (isBlocked) {
    return [];
  }
  const moving = cabinet.items.filter((item) =>
    cabinet.moving.includes(item.id)
  );
  return moving.filter((item) => item.parent !== folder);
}

export function moveTo(cabinet: Cabinet, folder: number): Cabinet {
  const origins = movedTo(cabinet, folder);
  if (origins.length === 0) {
    return { ...cabinet, isMoving: false };
  }
  let { items } = cabinet;
  for (const origin of origins) {
    const name = freeNameOf(items, folder, origin.name);
    items = withItem(items, { ...origin, name, parent: folder });
  }
  return {
    ...cabinet,
    items,
    selected: [],
    isMoving: false,
    isPreviewOpen: false,
    message: `Moved to ${nameOf(cabinet, folder)}`,
  };
}

export function deletedWith(cabinet: Cabinet, ids: number[]) {
  return cabinet.items.filter((item) =>
    ids.some((id) => isInside(cabinet, item.id, id))
  );
}

export function deleteItems(cabinet: Cabinet, ids: number[]): Cabinet {
  const gone = deletedWith(cabinet, ids);
  return {
    ...cabinet,
    items: cabinet.items.filter((item) => !gone.includes(item)),
    selected: [],
    isPreviewOpen: false,
    message: 'Deleted',
  };
}

export function restore(cabinet: Cabinet, items: FileItem[]): Cabinet {
  const ids = items.map((item) => item.id);
  const others = cabinet.items.filter((item) => !ids.includes(item.id));
  return { ...cabinet, items: [...others, ...items], message: 'Put back' };
}

export function startUpload(cabinet: Cabinet): Cabinet {
  const parent = folderOf(cabinet);
  const { nextId } = cabinet;
  const arrivals = ARRIVALS.map((arrival, index) => ({
    ...arrival,
    id: nextId + index,
    parent,
    share: 0,
  }));
  return {
    ...cabinet,
    uploads: [...cabinet.uploads, ...arrivals],
    message: 'Upload started',
    nextId: nextId + arrivals.length,
  };
}

export function cancelUpload(cabinet: Cabinet, id: number): Cabinet {
  const uploads = cabinet.uploads.filter((upload) => upload.id !== id);
  return { ...cabinet, uploads };
}

function landingOf(cabinet: Cabinet, upload: Upload) {
  const hasFolder = itemOf(cabinet, upload.parent) !== undefined;
  if (hasFolder) {
    return upload.parent;
  }
  return HOME;
}

export function advanceUpload(cabinet: Cabinet): Cabinet {
  const [upload, ...waiting] = cabinet.uploads;
  if (!upload) {
    return cabinet;
  }
  const share = upload.share + STEP_SHARE;
  if (share < 1) {
    const advanced = { ...upload, share };
    return { ...cabinet, uploads: [advanced, ...waiting] };
  }
  const parent = landingOf(cabinet, upload);
  const name = freeNameOf(cabinet.items, parent, upload.name);
  const file: FileItem = {
    id: upload.id,
    parent,
    name,
    kind: upload.kind,
    size: upload.size,
    changed: 'Just now',
    excerpt: '',
    isStarred: false,
  };
  return {
    ...cabinet,
    items: [...cabinet.items, file],
    uploads: waiting,
    message: `${name} uploaded`,
  };
}

import { wordsOf } from '@/registry/ndeko/lib/words';

import {
  FIRST_FOLDERS,
  FIRST_NOTES,
  type BlockKind,
  type FirstNote,
} from './data';

const LONGEST_NAME = 32;

const SNIPPET_LEAD = 24;

export type View =
  | { kind: 'all' }
  | { kind: 'folder'; id: number }
  | { kind: 'tag'; tag: string }
  | { kind: 'trash' };

export type Block = {
  id: number;
  kind: BlockKind;
  text: string;
  isDone: boolean;
};

export type Note = {
  id: number;
  folder: number | null;
  title: string;
  edited: string;
  tags: readonly string[];
  isPinned: boolean;
  isTrashed: boolean;
  blocks: readonly Block[];
  order: number;
};

export type Folder = {
  id: number;
  name: string;
};

export type Doomed = { kind: 'note'; id: number } | { kind: 'trash' };

export type Notebook = {
  view: View;
  query: string;
  notes: readonly Note[];
  folders: readonly Folder[];
  open: number | null;
  isReading: boolean;
  isNavOpen: boolean;
  doomed: Doomed | null;
  message: string;
  lastId: number;
};

export type BlockChange = {
  notebook: Notebook;
  target: number | null;
};

export const ALL_NOTES: View = { kind: 'all' };

export const TRASH: View = { kind: 'trash' };

export const BLOCK_KINDS: readonly BlockKind[] = [
  'text',
  'heading',
  'todo',
  'bullet',
];

export const KIND_NAMES: Record<BlockKind, string> = {
  text: 'Text',
  heading: 'Heading',
  todo: 'Checklist',
  bullet: 'Bulleted list',
};

const TYPED_MARKS: readonly { mark: string; kind: BlockKind }[] = [
  { mark: '# ', kind: 'heading' },
  { mark: '- ', kind: 'bullet' },
  { mark: '[] ', kind: 'todo' },
];

export function titleOf(note: Note) {
  const title = note.title.trim();
  if (title === '') {
    return 'Untitled note';
  }
  return title;
}

export function wordsIn(note: Note) {
  let count = 0;
  for (const block of note.blocks) {
    count += wordsOf(block.text).length;
  }
  return count;
}

export function progressOf(note: Note) {
  const todos = note.blocks.filter((block) => block.kind === 'todo');
  if (todos.length === 0) {
    return null;
  }
  const done = todos.filter((block) => block.isDone);
  return { done: done.length, all: todos.length };
}

function contains(text: string, query: string) {
  return text.toLowerCase().includes(query);
}

function firstWordsOf(note: Note) {
  const first = note.blocks.find((block) => block.text.trim() !== '');
  return first?.text ?? 'No text yet';
}

export function snippetOf(note: Note, typed: string) {
  const query = typed.trim().toLowerCase();
  if (query === '') {
    return firstWordsOf(note);
  }
  const hit = note.blocks.find((block) => contains(block.text, query));
  if (!hit) {
    return firstWordsOf(note);
  }
  const [before] = hit.text.toLowerCase().split(query);
  const lead = Array.from(before).length;
  const skipped = Math.max(lead - SNIPPET_LEAD, 0);
  const letters = Array.from(hit.text);
  return letters.slice(skipped).join('');
}

function firstNote(note: FirstNote, index: number): Note {
  const id = index + 1;
  const blocks = note.blocks.map((block, place) => ({
    ...block,
    id: id * 1000 + place,
  }));
  return { ...note, id, blocks, order: 1000 - id };
}

export function firstNotebook(): Notebook {
  return {
    view: ALL_NOTES,
    query: '',
    notes: FIRST_NOTES.map(firstNote),
    folders: FIRST_FOLDERS,
    open: 1,
    isReading: false,
    isNavOpen: false,
    doomed: null,
    message: '',
    lastId: 50_000,
  };
}

export function isSameView(one: View, other: View) {
  if (one.kind === 'folder' && other.kind === 'folder') {
    return one.id === other.id;
  }
  if (one.kind === 'tag' && other.kind === 'tag') {
    return one.tag === other.tag;
  }
  return one.kind === other.kind;
}

export function openNoteOf(notebook: Notebook) {
  return notebook.notes.find((note) => note.id === notebook.open);
}

export function blockOf(notebook: Notebook, id: number) {
  const note = openNoteOf(notebook);
  return note?.blocks.find((block) => block.id === id);
}

export function folderNameOf(notebook: Notebook, id: number | null) {
  const found = notebook.folders.find((folder) => folder.id === id);
  return found?.name ?? 'No folder';
}

export function viewNameOf(notebook: Notebook) {
  const { view } = notebook;
  switch (view.kind) {
    case 'all':
      return 'All notes';
    case 'folder':
      return folderNameOf(notebook, view.id);
    case 'tag':
      return `#${view.tag}`;
    case 'trash':
      return 'Trash';
  }
}

function isIn(note: Note, view: View) {
  if (note.isTrashed) {
    return view.kind === 'trash';
  }
  switch (view.kind) {
    case 'all':
      return true;
    case 'folder':
      return note.folder === view.id;
    case 'tag':
      return note.tags.includes(view.tag);
    case 'trash':
      return false;
  }
}

export function countIn(notebook: Notebook, view: View) {
  return notebook.notes.filter((note) => isIn(note, view)).length;
}

function matches(note: Note, query: string) {
  const isInTitle = contains(note.title, query);
  const isInTags = note.tags.some((tag) => contains(tag, query));
  const isInText = note.blocks.some((block) => contains(block.text, query));
  return isInTitle || isInTags || isInText;
}

function byPlace(one: Note, other: Note) {
  if (one.isPinned === other.isPinned) {
    return other.order - one.order;
  }
  return Number(other.isPinned) - Number(one.isPinned);
}

export function listedOf(notebook: Notebook) {
  const query = notebook.query.trim().toLowerCase();
  const inView = notebook.notes.filter((note) => isIn(note, notebook.view));
  const found = inView.filter((note) => matches(note, query));
  return found.sort(byPlace);
}

export function tagsOf(notebook: Notebook) {
  const live = notebook.notes.filter((note) => !note.isTrashed);
  const tags = new Set(live.flatMap((note) => note.tags));
  return Array.from(tags).sort();
}

function withNote(
  notebook: Notebook,
  id: number,
  change: (note: Note) => Note
): Notebook {
  const notes = notebook.notes.map((note) => {
    if (note.id !== id) {
      return note;
    }
    return change(note);
  });
  return { ...notebook, notes };
}

function edit(notebook: Notebook, change: (note: Note) => Note): Notebook {
  if (notebook.open === null) {
    return notebook;
  }
  const order = notebook.lastId + 1;
  const counted = { ...notebook, lastId: order };
  return withNote(counted, notebook.open, (note) => ({
    ...change(note),
    order,
    edited: 'Just now',
  }));
}

function editBlock(
  notebook: Notebook,
  id: number,
  change: (block: Block) => Block
) {
  return edit(notebook, (note) => {
    const blocks = note.blocks.map((block) => {
      if (block.id !== id) {
        return block;
      }
      return change(block);
    });
    return { ...note, blocks };
  });
}

export function show(notebook: Notebook, view: View): Notebook {
  const shown = {
    ...notebook,
    view,
    query: '',
    isNavOpen: false,
    isReading: false,
  };
  const first = listedOf(shown).at(0);
  return { ...shown, open: first?.id ?? null };
}

export function read(notebook: Notebook, id: number): Notebook {
  return { ...notebook, open: id, isReading: true };
}

export function step(notebook: Notebook, by: -1 | 1): Notebook {
  const listed = listedOf(notebook);
  const index = listed.findIndex((note) => note.id === notebook.open);
  if (index === -1) {
    const first = listed.at(0);
    return { ...notebook, open: first?.id ?? null };
  }
  const target = listed[index + by];
  if (!target) {
    return notebook;
  }
  return { ...notebook, open: target.id };
}

function emptyBlock(id: number, kind: BlockKind): Block {
  return { id, kind, text: '', isDone: false };
}

function folderFor(view: View) {
  if (view.kind === 'folder') {
    return view.id;
  }
  return null;
}

function tagsFor(view: View) {
  if (view.kind === 'tag') {
    return [view.tag];
  }
  return [];
}

function viewForNew(view: View) {
  if (view.kind === 'trash') {
    return ALL_NOTES;
  }
  return view;
}

export function create(notebook: Notebook): Notebook {
  const { view } = notebook;
  const id = notebook.lastId + 1;
  const blockId = id + 1;
  const note: Note = {
    id,
    folder: folderFor(view),
    title: '',
    edited: 'Just now',
    tags: tagsFor(view),
    isPinned: false,
    isTrashed: false,
    blocks: [emptyBlock(blockId, 'text')],
    order: id,
  };
  const created = {
    ...notebook,
    view: viewForNew(view),
    notes: [...notebook.notes, note],
    query: '',
    message: 'New note created',
    lastId: blockId,
  };
  return read(created, id);
}

function close(notebook: Notebook, id: number): Notebook {
  const listed = listedOf(notebook);
  const found = listed.findIndex((note) => note.id === id);
  const index = Math.max(found, 0);
  const neighbour = listed[index + 1] ?? listed[index - 1];
  return { ...notebook, open: neighbour?.id ?? null, isReading: false };
}

export function trash(notebook: Notebook, id: number): Notebook {
  const closed = close(notebook, id);
  const trashed = withNote(closed, id, (note) => ({
    ...note,
    isTrashed: true,
    isPinned: false,
  }));
  return { ...trashed, message: 'Note moved to the trash' };
}

function closedInTrash(notebook: Notebook, id: number) {
  if (notebook.view.kind === 'trash') {
    return close(notebook, id);
  }
  return notebook;
}

export function restore(notebook: Notebook, id: number): Notebook {
  const closed = closedInTrash(notebook, id);
  const restored = withNote(closed, id, (note) => ({
    ...note,
    isTrashed: false,
  }));
  return { ...restored, message: 'Note restored' };
}

export function deleteDoomed(notebook: Notebook): Notebook {
  const { doomed } = notebook;
  if (!doomed) {
    return notebook;
  }
  if (doomed.kind === 'trash') {
    return {
      ...notebook,
      notes: notebook.notes.filter((note) => !note.isTrashed),
      open: null,
      isReading: false,
      doomed: null,
      message: 'Trash emptied',
    };
  }
  const closed = close(notebook, doomed.id);
  return {
    ...closed,
    notes: closed.notes.filter((note) => note.id !== doomed.id),
    doomed: null,
    message: 'Note deleted for good',
  };
}

export function togglePin(notebook: Notebook, id: number) {
  return withNote(notebook, id, (note) => ({
    ...note,
    isPinned: !note.isPinned,
  }));
}

export function moveTo(
  notebook: Notebook,
  id: number,
  folder: number | null
): Notebook {
  const moved = withNote(notebook, id, (note) => ({ ...note, folder }));
  const name = folderNameOf(notebook, folder);
  return { ...moved, message: `Moved to ${name}` };
}

export function folderProblemOf(notebook: Notebook, typed: string) {
  const name = typed.trim().toLowerCase();
  if (name === '') {
    return 'Give the folder a name';
  }
  const letters = Array.from(name);
  if (letters.length > LONGEST_NAME) {
    return 'Keep the name under 32 characters';
  }
  const isTaken = notebook.folders.some(
    (folder) => folder.name.toLowerCase() === name
  );
  if (isTaken) {
    return 'A folder already has this name';
  }
  return null;
}

export function createFolder(notebook: Notebook, name: string) {
  const id = notebook.lastId + 1;
  const folder = { id, name: name.trim() };
  const folders = [...notebook.folders, folder];
  return show({ ...notebook, folders, lastId: id }, { kind: 'folder', id });
}

export function renameNote(notebook: Notebook, title: string) {
  return edit(notebook, (note) => ({ ...note, title }));
}

function tagOf(typed: string) {
  const name = typed.trim().replace(/^#+/, '');
  return name.toLowerCase().replaceAll(' ', '-');
}

export function addTag(notebook: Notebook, typed: string) {
  const tag = tagOf(typed);
  if (tag === '') {
    return notebook;
  }
  return edit(notebook, (note) => {
    if (note.tags.includes(tag)) {
      return note;
    }
    return { ...note, tags: [...note.tags, tag] };
  });
}

export function removeTag(notebook: Notebook, tag: string) {
  return edit(notebook, (note) => ({
    ...note,
    tags: note.tags.filter((kept) => kept !== tag),
  }));
}

function written(block: Block, text: string): Block {
  const typed = TYPED_MARKS.find(({ mark }) => text.startsWith(mark));
  if (typed && block.kind === 'text') {
    const rest = text.slice(typed.mark.length);
    return { ...block, kind: typed.kind, text: rest };
  }
  return { ...block, text };
}

export function write(notebook: Notebook, id: number, text: string) {
  return editBlock(notebook, id, (block) => written(block, text));
}

export function toggleDone(notebook: Notebook, id: number) {
  return editBlock(notebook, id, (block) => ({
    ...block,
    isDone: !block.isDone,
  }));
}

export function changeKind(notebook: Notebook, id: number, kind: BlockKind) {
  return editBlock(notebook, id, (block) => ({
    ...block,
    kind,
    isDone: false,
  }));
}

function nextKindOf(kind: BlockKind): BlockKind {
  if (kind === 'heading') {
    return 'text';
  }
  return kind;
}

export function split(
  notebook: Notebook,
  id: number,
  caret: number
): BlockChange {
  const block = blockOf(notebook, id);
  if (!block) {
    return { notebook, target: id };
  }
  const isList = block.kind === 'todo' || block.kind === 'bullet';
  const endsList = isList && block.text === '';
  if (endsList) {
    return { notebook: changeKind(notebook, id, 'text'), target: id };
  }
  const addedId = notebook.lastId + 1;
  const before = { ...block, text: block.text.slice(0, caret) };
  const added = {
    ...emptyBlock(addedId, nextKindOf(block.kind)),
    text: block.text.slice(caret),
  };
  const next = edit({ ...notebook, lastId: addedId }, (note) => ({
    ...note,
    blocks: note.blocks.flatMap((current) => {
      if (current.id !== id) {
        return [current];
      }
      return [before, added];
    }),
  }));
  return { notebook: next, target: addedId };
}

export function append(notebook: Notebook, kind: BlockKind): BlockChange {
  const id = notebook.lastId + 1;
  const added = emptyBlock(id, kind);
  const next = edit({ ...notebook, lastId: id }, (note) => ({
    ...note,
    blocks: [...note.blocks, added],
  }));
  return { notebook: next, target: id };
}

function withSpare(blocks: readonly Block[], spareId: number) {
  if (blocks.length === 0) {
    return [emptyBlock(spareId, 'text')];
  }
  return blocks;
}

export function removeBlock(notebook: Notebook, id: number): BlockChange {
  const spareId = notebook.lastId + 1;
  const blocks = openNoteOf(notebook)?.blocks ?? [];
  const index = blocks.findIndex((block) => block.id === id);
  if (index === -1) {
    return { notebook, target: null };
  }
  const kept = withSpare(blocks.toSpliced(index, 1), spareId);
  const above = Math.max(index - 1, 0);
  const next = edit({ ...notebook, lastId: spareId }, (note) => ({
    ...note,
    blocks: kept,
  }));
  return { notebook: next, target: kept[above].id };
}

export function erase(notebook: Notebook, id: number): BlockChange {
  const block = blockOf(notebook, id);
  if (!block) {
    return { notebook, target: null };
  }
  if (block.kind !== 'text') {
    return { notebook: changeKind(notebook, id, 'text'), target: id };
  }
  return removeBlock(notebook, id);
}

function swapped(blocks: readonly Block[], id: number, by: -1 | 1) {
  const from = blocks.findIndex((block) => block.id === id);
  const to = from + by;
  const isKnown = from !== -1;
  const isInNote = to >= 0 && to < blocks.length;
  if (!isKnown || !isInNote) {
    return blocks;
  }
  const next = [...blocks];
  next[from] = blocks[to];
  next[to] = blocks[from];
  return next;
}

export function moveBlock(notebook: Notebook, id: number, by: -1 | 1) {
  return edit(notebook, (note) => ({
    ...note,
    blocks: swapped(note.blocks, id, by),
  }));
}

export function neighbourOf(notebook: Notebook, id: number, by: -1 | 1) {
  const blocks = openNoteOf(notebook)?.blocks ?? [];
  const index = blocks.findIndex((block) => block.id === id);
  if (index === -1) {
    return null;
  }
  const neighbour = blocks[index + by];
  return neighbour?.id ?? null;
}

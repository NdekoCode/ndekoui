import type { Dispatch, SetStateAction } from 'react';

import type { Segment } from '@/registry/ndeko/ui/segments';

import { FIRST_SCREENS } from './data';

export type Kind = 'title' | 'text' | 'note';

export type Scale = 'small' | 'medium' | 'large';

export type Align = 'start' | 'middle' | 'end';

export type Layer = {
  id: number;
  kind: Kind;
  text: string;
  scale: Scale;
  align: Align;
  isVisible: boolean;
};

export type SignScreen = {
  id: number;
  name: string;
  layers: readonly Layer[];
};

export const KINDS: readonly Kind[] = ['title', 'text', 'note'];

export const KIND_LABELS: Record<Kind, string> = {
  title: 'Title',
  text: 'Text',
  note: 'Note',
};

export const SCALES: readonly Segment<Scale>[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

export const ALIGNS: readonly Segment<Align>[] = [
  { value: 'start', label: 'Left' },
  { value: 'middle', label: 'Center' },
  { value: 'end', label: 'Right' },
];

type Moment = {
  screens: readonly SignScreen[];
  screenId: number;
  selected: number | null;
};

export type Editor = Moment & {
  past: readonly Moment[];
  typing: number | null;
  nextId: number;
  spoken: string;
};

export type EditorProps = {
  editor: Editor;
  setEditor: Dispatch<SetStateAction<Editor>>;
};

export const FIRST_EDITOR: Editor = {
  screens: FIRST_SCREENS,
  screenId: 1,
  selected: 1,
  past: [],
  typing: null,
  nextId: 9,
  spoken: '',
};

export function screenOf(editor: Editor) {
  const { screens, screenId } = editor;
  const found = screens.find((screen) => screen.id === screenId);
  return found ?? screens[0];
}

export function selectedLayerOf(editor: Editor) {
  const { layers } = screenOf(editor);
  return layers.find((layer) => layer.id === editor.selected);
}

export function openScreen(editor: Editor, screenId: number): Editor {
  const opened = { ...editor, screenId, typing: null };
  const [firstLayer] = screenOf(opened).layers;
  return { ...opened, selected: firstLayer?.id ?? null };
}

export function selectLayer(editor: Editor, id: number): Editor {
  return { ...editor, selected: id, typing: null };
}

function remember(editor: Editor): Editor {
  const { screens, screenId, selected } = editor;
  const past = [...editor.past, { screens, screenId, selected }];
  return { ...editor, past, typing: null };
}

function withLayers(editor: Editor, layers: readonly Layer[]): Editor {
  const { id: openId } = screenOf(editor);
  const screens = editor.screens.map((screen) => {
    if (screen.id !== openId) {
      return screen;
    }
    return { ...screen, layers };
  });
  return { ...editor, screens };
}

function changeLayer(
  editor: Editor,
  id: number,
  change: Partial<Layer>
): Editor {
  const layers = screenOf(editor).layers.map((layer) => {
    if (layer.id !== id) {
      return layer;
    }
    return { ...layer, ...change };
  });
  return withLayers(editor, layers);
}

export function changeText(editor: Editor, text: string): Editor {
  const { selected, typing } = editor;
  if (selected === null) {
    return editor;
  }
  if (typing === selected) {
    return changeLayer(editor, selected, { text });
  }
  const remembered = { ...remember(editor), typing: selected };
  return changeLayer(remembered, selected, { text });
}

export function changeLook(
  editor: Editor,
  look: Partial<Pick<Layer, 'scale' | 'align'>>
): Editor {
  if (editor.selected === null) {
    return editor;
  }
  return changeLayer(remember(editor), editor.selected, look);
}

export function toggleVisible(editor: Editor, id: number): Editor {
  const { layers } = screenOf(editor);
  const layer = layers.find((candidate) => candidate.id === id);
  if (!layer) {
    return editor;
  }
  return changeLayer(remember(editor), id, { isVisible: !layer.isVisible });
}

export function canMove(editor: Editor, step: -1 | 1) {
  const { layers } = screenOf(editor);
  const place = layers.findIndex((layer) => layer.id === editor.selected);
  const isPlaced = place !== -1;
  const hasNeighbor = layers[place + step] !== undefined;
  return isPlaced && hasNeighbor;
}

export function moveLayer(editor: Editor, step: -1 | 1): Editor {
  if (!canMove(editor, step)) {
    return editor;
  }
  const layers = [...screenOf(editor).layers];
  const place = layers.findIndex((layer) => layer.id === editor.selected);
  const [moved] = layers.splice(place, 1);
  layers.splice(place + step, 0, moved);
  return withLayers(remember(editor), layers);
}

export function addLayer(editor: Editor, kind: Kind): Editor {
  const id = editor.nextId;
  const label = KIND_LABELS[kind];
  const layer: Layer = {
    id,
    kind,
    text: `New ${label.toLowerCase()}`,
    scale: 'medium',
    align: 'start',
    isVisible: true,
  };
  const layers = [...screenOf(editor).layers, layer];
  return {
    ...withLayers(remember(editor), layers),
    nextId: id + 1,
    selected: id,
    spoken: `${label} added`,
  };
}

export function removeLayer(editor: Editor): Editor {
  if (editor.selected === null) {
    return editor;
  }
  const { layers } = screenOf(editor);
  const kept = layers.filter((layer) => layer.id !== editor.selected);
  return {
    ...withLayers(remember(editor), kept),
    selected: null,
    spoken: 'Layer removed',
  };
}

export function canUndo(editor: Editor) {
  return editor.past.length > 0;
}

export function undo(editor: Editor): Editor {
  const moment = editor.past.at(-1);
  if (!moment) {
    return editor;
  }
  return {
    ...editor,
    ...moment,
    past: editor.past.slice(0, -1),
    typing: null,
    spoken: 'Last change undone',
  };
}

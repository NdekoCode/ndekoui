'use client';

import { useState } from 'react';

import {
  isMarked,
  replacedBlock,
  splitBlock,
  toggledMark,
  written,
  type Block,
  type BlockKind,
  type Marker,
  type Selection,
} from './blocks';

const MARKERS_BY_KEY: Record<string, Marker> = { b: '**', i: '_', e: '`' };

const TEXT_START: Selection = { start: 0, end: 0 };

function selectionOf(field: HTMLTextAreaElement): Selection {
  return { start: field.selectionStart, end: field.selectionEnd };
}

function toggledKindOf(current: BlockKind, picked: BlockKind): BlockKind {
  if (current === picked) {
    return 'text';
  }
  return picked;
}

function neighbourOf(
  blocks: readonly Block[],
  block: Block,
  key: string,
  caret: number
): Block | undefined {
  const index = blocks.indexOf(block);
  if (key === 'ArrowUp' && caret === 0) {
    return blocks[index - 1];
  }
  if (key === 'ArrowDown' && caret === block.text.length) {
    return blocks[index + 1];
  }
  return undefined;
}

export function useBlockEditor(firstBlocks: readonly Block[]) {
  const [blocks, setBlocks] = useState(firstBlocks);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [selection, setSelection] = useState(TEXT_START);
  const [caret, setCaret] = useState(TEXT_START);
  const activeBlock = blocks.find((block) => block.id === activeId);

  function focus(id: number, next: Selection) {
    setActiveId(id);
    setSelection(next);
    setCaret({ ...next });
  }

  function focusEnd(block: Block) {
    const end = block.text.length;
    focus(block.id, { start: end, end });
  }

  function leave(id: number) {
    setActiveId((current) => {
      if (current === id) {
        return null;
      }
      return current;
    });
  }

  function readSelection(field: HTMLTextAreaElement) {
    setSelection(selectionOf(field));
  }

  function write(block: Block, field: HTMLTextAreaElement) {
    const next = written(block, field.value);
    setBlocks(replacedBlock(blocks, next));
    if (next.kind !== block.kind) {
      focus(block.id, TEXT_START);
      return;
    }
    readSelection(field);
  }

  function pickKind(picked: BlockKind) {
    if (!activeBlock) {
      return;
    }
    const kind = toggledKindOf(activeBlock.kind, picked);
    setBlocks(replacedBlock(blocks, { ...activeBlock, kind, isDone: false }));
    focus(activeBlock.id, selection);
  }

  function toggleDone(block: Block) {
    setBlocks(replacedBlock(blocks, { ...block, isDone: !block.isDone }));
  }

  function mark(marker: Marker) {
    if (!activeBlock) {
      return;
    }
    const edit = toggledMark(activeBlock.text, selection, marker);
    setBlocks(replacedBlock(blocks, written(activeBlock, edit.text)));
    focus(activeBlock.id, edit.selection);
  }

  function isMarkedWith(marker: Marker) {
    if (!activeBlock) {
      return false;
    }
    return isMarked(activeBlock.text, selection, marker);
  }

  function split(block: Block, at: Selection) {
    const isEmptyItem = block.text === '' && block.kind !== 'text';
    if (isEmptyItem) {
      setBlocks(replacedBlock(blocks, { ...block, kind: 'text' }));
      return;
    }
    const next = splitBlock(blocks, block, at);
    setBlocks(next.blocks);
    focus(next.added.id, TEXT_START);
  }

  function stepBack(event: React.KeyboardEvent, block: Block, at: Selection) {
    const isAtStart = at.start === 0 && at.end === 0;
    if (!isAtStart) {
      return;
    }
    if (block.kind !== 'text') {
      event.preventDefault();
      setBlocks(replacedBlock(blocks, { ...block, kind: 'text' }));
      focus(block.id, TEXT_START);
      return;
    }
    const index = blocks.indexOf(block);
    if (index === 0) {
      return;
    }
    event.preventDefault();
    const previous = blocks[index - 1];
    const merged = { ...previous, text: `${previous.text}${block.text}` };
    setBlocks(blocks.toSpliced(index - 1, 2, merged));
    const end = previous.text.length;
    focus(previous.id, { start: end, end });
  }

  function step(event: React.KeyboardEvent, block: Block, at: Selection) {
    const target = neighbourOf(blocks, block, event.key, at.start);
    if (!target) {
      return;
    }
    event.preventDefault();
    focusEnd(target);
  }

  function pressKey(
    event: React.KeyboardEvent<HTMLTextAreaElement>,
    block: Block
  ) {
    const at = selectionOf(event.currentTarget);
    const isPlainEnter = event.key === 'Enter' && !event.shiftKey;
    if (isPlainEnter) {
      event.preventDefault();
      split(block, at);
      return;
    }
    const hasCommand = event.ctrlKey || event.metaKey;
    const marker = MARKERS_BY_KEY[event.key.toLowerCase()];
    if (hasCommand && marker) {
      event.preventDefault();
      mark(marker);
      return;
    }
    switch (event.key) {
      case 'Backspace':
        stepBack(event, block, at);
        return;
      case 'ArrowUp':
      case 'ArrowDown':
        step(event, block, at);
    }
  }

  return {
    blocks,
    activeBlock,
    caret,
    focusEnd,
    leave,
    readSelection,
    write,
    pickKind,
    toggleDone,
    mark,
    isMarkedWith,
    pressKey,
  };
}

export type BlockEditor = ReturnType<typeof useBlockEditor>;

'use client';

import { useState } from 'react';

import {
  blockOf,
  followingKindOf,
  nextIdOf,
  patchBlock,
  typedPatchOf,
  type Block,
  type BlockKind,
} from './blocks';
import {
  BOLD,
  CODE,
  isMarked,
  ITALIC,
  rangeOf,
  toggleMark,
  type Marker,
  type TextRange,
} from './text-edit';

const MARKER_KEYS: Record<string, Marker | undefined> = {
  b: BOLD,
  i: ITALIC,
  e: CODE,
};

export type Caret = TextRange & {
  id: number;
};

const NO_SELECTION: TextRange = { start: 0, end: 0 };

function toggledKindOf(current: BlockKind, picked: BlockKind) {
  if (current === picked) {
    return 'text';
  }
  return picked;
}

function stepOf(block: Block, isUp: boolean) {
  if (isUp) {
    return { edge: 0, offset: -1 };
  }
  return { edge: block.text.length, offset: 1 };
}

export type BlockKeyEvent = React.KeyboardEvent<HTMLTextAreaElement>;

export function useBlockEditor(firstBlocks: readonly Block[]) {
  const [blocks, setBlocks] = useState(firstBlocks);
  const [caret, setCaret] = useState<Caret | null>(null);
  const [selection, setSelection] = useState(NO_SELECTION);
  const activeBlock = blockOf(blocks, caret?.id);

  function patch(id: number, change: Partial<Block>) {
    setBlocks((current) => patchBlock(current, id, change));
  }

  function focus(id: number, { start, end }: TextRange) {
    setCaret({ id, start, end });
    setSelection({ start, end });
  }

  function focusEnd(block: Block) {
    const end = block.text.length;
    focus(block.id, { start: end, end });
  }

  function leave(id: number) {
    setCaret((current) => {
      if (current?.id === id) {
        return null;
      }
      return current;
    });
  }

  function write(block: Block, field: HTMLTextAreaElement) {
    const typedPatch = typedPatchOf(block, field.value);
    if (typedPatch) {
      patch(block.id, typedPatch);
      focus(block.id, NO_SELECTION);
      return;
    }
    patch(block.id, { text: field.value });
    setSelection(rangeOf(field));
  }

  function toggleKind(kind: BlockKind) {
    if (!activeBlock) {
      return;
    }
    const nextKind = toggledKindOf(activeBlock.kind, kind);
    patch(activeBlock.id, { kind: nextKind, isDone: false });
    focus(activeBlock.id, selection);
  }

  function replaceActive(text: string, kind: BlockKind) {
    if (!activeBlock) {
      return;
    }
    const nextBlock = { ...activeBlock, text, kind, isDone: false };
    patch(activeBlock.id, nextBlock);
    focusEnd(nextBlock);
  }

  function markRange(block: Block, range: TextRange, marker: Marker) {
    const edit = toggleMark(block.text, range, marker);
    patch(block.id, { text: edit.text });
    focus(block.id, edit);
  }

  function mark(marker: Marker) {
    if (activeBlock) {
      markRange(activeBlock, selection, marker);
    }
  }

  function split(block: Block, { start, end }: TextRange) {
    const isEmptyItem = block.text === '' && block.kind !== 'text';
    if (isEmptyItem) {
      patch(block.id, { kind: 'text', isDone: false });
      return;
    }
    const nextBlock: Block = {
      id: nextIdOf(blocks),
      kind: followingKindOf(block.kind),
      text: block.text.slice(end),
    };
    const nextBlocks = patchBlock(blocks, block.id, {
      text: block.text.slice(0, start),
    });
    const index = blocks.indexOf(block);
    nextBlocks.splice(index + 1, 0, nextBlock);
    setBlocks(nextBlocks);
    focus(nextBlock.id, NO_SELECTION);
  }

  function stepBack(event: BlockKeyEvent, block: Block) {
    const { start, end } = rangeOf(event.currentTarget);
    const isAtStart = start === 0 && end === 0;
    if (!isAtStart) {
      return;
    }
    if (block.kind !== 'text') {
      event.preventDefault();
      patch(block.id, { kind: 'text', isDone: false });
      return;
    }
    const index = blocks.indexOf(block);
    const previous = blocks[index - 1];
    if (!previous) {
      return;
    }
    event.preventDefault();
    const text = `${previous.text}${block.text}`;
    const kept = blocks.filter((other) => other.id !== block.id);
    setBlocks(patchBlock(kept, previous.id, { text }));
    focusEnd(previous);
  }

  function step(event: BlockKeyEvent, block: Block, isUp: boolean) {
    const { start } = rangeOf(event.currentTarget);
    const { edge, offset } = stepOf(block, isUp);
    const index = blocks.indexOf(block);
    const target = blocks[index + offset];
    if (start !== edge || !target) {
      return;
    }
    event.preventDefault();
    focusEnd(target);
  }

  function pressKey(event: BlockKeyEvent, block: Block) {
    const isPlainEnter = event.key === 'Enter' && !event.shiftKey;
    if (isPlainEnter) {
      event.preventDefault();
      split(block, rangeOf(event.currentTarget));
      return;
    }
    const hasCommand = event.ctrlKey || event.metaKey;
    const marker = MARKER_KEYS[event.key.toLowerCase()];
    if (hasCommand && marker) {
      event.preventDefault();
      markRange(block, rangeOf(event.currentTarget), marker);
      return;
    }
    switch (event.key) {
      case 'Backspace':
        stepBack(event, block);
        break;
      case 'ArrowUp':
        step(event, block, true);
        break;
      case 'ArrowDown':
        step(event, block, false);
        break;
    }
  }

  function isActiveMarked(marker: Marker) {
    if (!activeBlock) {
      return false;
    }
    return isMarked(activeBlock.text, selection, marker);
  }

  return {
    blocks,
    caret,
    selection,
    activeBlock,
    patch,
    focusEnd,
    leave,
    write,
    readSelection: setSelection,
    toggleKind,
    replaceActive,
    mark,
    isActiveMarked,
    pressKey,
  };
}

export type BlockEditor = ReturnType<typeof useBlockEditor>;

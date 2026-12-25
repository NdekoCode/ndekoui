import type { Dispatch, SetStateAction } from 'react';

import { answerTo } from './answers';
import {
  FILES,
  MODELS,
  PROJECTS,
  STARTING_CHATS,
  STARTING_DOCUMENTS,
} from './data';
import { countLabelOf, titleFrom, wordCountOf } from './format';

export type BlockKind = 'heading' | 'text' | 'point';

export type Block = {
  kind: BlockKind;
  text: string;
};

export type Document = {
  versions: Block[][];
  place: number;
};

export type PersonTurn = {
  author: 'person';
  text: string;
  quote: string | null;
  files: number[];
};

export type ModelTurn = {
  author: 'model';
  text: string;
  version?: number;
};

export type Turn = PersonTurn | ModelTurn;

export type Chat = {
  id: number;
  project: number;
  title: string;
  turns: Turn[];
};

type Stream = {
  words: string[];
  shown: number;
  blocks?: Block[];
};

export type Studio = {
  project: number;
  chats: Chat[];
  chat: number;
  documents: Document[];
  draft: string;
  attached: number[];
  quote: string | null;
  model: string;
  stream: Stream | null;
  isSideOpen: boolean;
  isCanvasOpen: boolean;
  editing: number | null;
  editText: string;
  spoken: string;
};

export type StudioProps = {
  studio: Studio;
  setStudio: Dispatch<SetStateAction<Studio>>;
};

export const STARTING_STUDIO: Studio = {
  project: 0,
  chats: STARTING_CHATS,
  chat: 1,
  documents: STARTING_DOCUMENTS,
  draft: '',
  attached: [],
  quote: null,
  model: MODELS[0].id,
  stream: null,
  isSideOpen: false,
  isCanvasOpen: false,
  editing: null,
  editText: '',
  spoken: '',
};

export function openProject(current: Studio, project: number): Studio {
  if (project === current.project) {
    return current;
  }
  const studio = stop(current);
  const first = studio.chats.find((chat) => chat.project === project);
  return {
    ...studio,
    project,
    attached: [],
    quote: null,
    editing: null,
    chat: first?.id ?? studio.chat,
  };
}

export function openChat(current: Studio, id: number): Studio {
  return { ...stop(current), chat: id, isSideOpen: false };
}

export function startChat(current: Studio): Studio {
  const studio = { ...stop(current), isSideOpen: false };
  const empty = chatsOf(studio).find((chat) => chat.turns.length === 0);
  if (empty) {
    return { ...studio, chat: empty.id };
  }
  const ids = studio.chats.map((chat) => chat.id);
  const id = Math.max(...ids) + 1;
  const chat: Chat = {
    id,
    project: studio.project,
    title: 'New chat',
    turns: [],
  };
  return { ...studio, chats: [chat, ...studio.chats], chat: id };
}

export function chatsOf(studio: Studio) {
  return studio.chats.filter((chat) => chat.project === studio.project);
}

export function currentChatOf(studio: Studio) {
  return studio.chats.find((chat) => chat.id === studio.chat);
}

export function projectFilesOf(studio: Studio) {
  return FILES.filter((file) => file.project === studio.project);
}

export function projectNameOf(studio: Studio) {
  return PROJECTS[studio.project].name;
}

export function toggleFile(studio: Studio, id: number): Studio {
  if (studio.attached.includes(id)) {
    const attached = studio.attached.filter((file) => file !== id);
    return { ...studio, attached };
  }
  return { ...studio, attached: [...studio.attached, id] };
}

export function modelOf(studio: Studio) {
  const found = MODELS.find((model) => model.id === studio.model);
  return found ?? MODELS[0];
}

export function canSend(studio: Studio) {
  const hasWords = studio.draft.trim() !== '';
  return hasWords && studio.stream === null;
}

function withTurn(studio: Studio, turn: Turn): Studio {
  const chats = studio.chats.map((chat) => {
    if (chat.id !== studio.chat) {
      return chat;
    }
    return { ...chat, turns: [...chat.turns, turn] };
  });
  return { ...studio, chats };
}

function withTitle(studio: Studio, prompt: string): Studio {
  const chats = studio.chats.map((chat) => {
    const isCurrent = chat.id === studio.chat;
    const isEmpty = chat.turns.length === 0;
    if (!isCurrent || !isEmpty) {
      return chat;
    }
    return { ...chat, title: titleFrom(prompt) };
  });
  return { ...studio, chats };
}

export function send(current: Studio): Studio {
  if (!canSend(current)) {
    return current;
  }
  const saved = saveEditing(current);
  const prompt = saved.draft.trim();
  const { quote, attached: files, project } = saved;
  const answer = answerTo({
    prompt,
    quote,
    files,
    project,
    blocks: blocksOf(saved),
  });
  const titled = withTitle(saved, prompt);
  const asked = withTurn(titled, {
    author: 'person',
    text: prompt,
    quote,
    files,
  });
  return {
    ...asked,
    draft: '',
    quote: null,
    attached: [],
    stream: {
      words: answer.text.split(' '),
      shown: 0,
      blocks: answer.blocks,
    },
  };
}

function textOf(stream: Stream) {
  return stream.words.slice(0, stream.shown).join(' ');
}

export function streamedTextOf(studio: Studio) {
  if (!studio.stream) {
    return '';
  }
  return textOf(studio.stream);
}

export function beat(studio: Studio): Studio {
  if (!studio.stream) {
    return studio;
  }
  const { words, shown } = studio.stream;
  const next = shown + modelOf(studio).wordsPerBeat;
  const stream = { ...studio.stream, shown: Math.min(next, words.length) };
  if (stream.shown === words.length) {
    return finish(studio, stream);
  }
  return { ...studio, stream };
}

function finish(current: Studio, stream: Stream): Studio {
  const studio = {
    ...current,
    stream: null,
    spoken: 'The answer is complete',
  };
  const text = textOf(stream);
  if (!stream.blocks) {
    return withTurn(studio, { author: 'model', text });
  }
  const saved = saveVersion(studio, stream.blocks);
  const version = documentOf(saved).versions.length;
  return withTurn(saved, { author: 'model', text, version });
}

export function stop(current: Studio): Studio {
  const { stream } = current;
  if (!stream) {
    return current;
  }
  const studio = { ...current, stream: null };
  if (stream.shown === 0) {
    return studio;
  }
  const text = `${textOf(stream)} (stopped)`;
  return withTurn(studio, { author: 'model', text });
}

function documentOf(studio: Studio) {
  return studio.documents[studio.project];
}

function withDocument(studio: Studio, document: Document): Studio {
  const documents = studio.documents.map((candidate, index) => {
    if (index !== studio.project) {
      return candidate;
    }
    return document;
  });
  return { ...studio, documents };
}

function saveVersion(studio: Studio, blocks: Block[]): Studio {
  const { versions, place } = documentOf(studio);
  const kept = versions.slice(0, place + 1);
  return withDocument(studio, {
    versions: [...kept, blocks],
    place: kept.length,
  });
}

export function blocksOf(studio: Studio) {
  const { versions, place } = documentOf(studio);
  return versions[place];
}

export function canvasLineOf(studio: Studio) {
  const { versions, place } = documentOf(studio);
  const words = wordCountOf(versions[place]);
  const count = countLabelOf(words, 'word', 'words');
  return `Version ${place + 1} of ${versions.length}, ${count}`;
}

export function hasOlder(studio: Studio) {
  return documentOf(studio).place > 0;
}

export function hasNewer(studio: Studio) {
  const { versions, place } = documentOf(studio);
  return place + 1 < versions.length;
}

export function showVersion(studio: Studio, version: number): Studio {
  const document = documentOf(studio);
  const latest = Math.min(version, document.versions.length);
  const shown = Math.max(latest, 1);
  const moved = withDocument(studio, { ...document, place: shown - 1 });
  return { ...moved, editing: null, isCanvasOpen: true };
}

export function stepVersion(studio: Studio, step: number): Studio {
  const version = documentOf(studio).place + 1;
  return showVersion(studio, version + step);
}

export function askAbout(studio: Studio, index: number): Studio {
  return {
    ...studio,
    quote: blocksOf(studio)[index].text,
    isCanvasOpen: false,
    spoken: 'Passage added to your message',
  };
}

export function startEditing(studio: Studio, index: number): Studio {
  if (studio.stream) {
    return studio;
  }
  const editText = blocksOf(studio)[index].text;
  return { ...studio, editing: index, editText };
}

export function stopEditing(studio: Studio): Studio {
  return { ...studio, editing: null };
}

export function saveEditing(current: Studio): Studio {
  const { editing } = current;
  if (editing === null) {
    return current;
  }
  const studio = stopEditing(current);
  const blocks = blocksOf(studio);
  const text = studio.editText.trim();
  const isSame = blocks[editing].text === text;
  if (isSame || text === '') {
    return studio;
  }
  const edited = blocks.map((block, index) => {
    if (index !== editing) {
      return block;
    }
    return { ...block, text };
  });
  const saved = saveVersion(studio, edited);
  return { ...saved, spoken: 'Saved as a new version' };
}

export function escape(studio: Studio): Studio {
  if (studio.editing !== null) {
    return stopEditing(studio);
  }
  if (studio.isCanvasOpen || studio.isSideOpen) {
    return { ...studio, isCanvasOpen: false, isSideOpen: false };
  }
  return stop(studio);
}

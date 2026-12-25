'use client';

import {
  FileTextIcon,
  PanelLeftIcon,
  PanelRightIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  ChatContainerContent,
  ChatContainerRoot,
} from '@/registry/ndeko/ui/chat-container';
import { Markdown } from '@/registry/ndeko/ui/chat-markdown';
import { StreamCaret } from '@/registry/ndeko/ui/streamed-text';

import { Composer } from './composer';
import { FILES, SUGGESTIONS } from './data';
import {
  currentChatOf,
  projectNameOf,
  send,
  showVersion,
  streamedTextOf,
  type ModelTurn,
  type PersonTurn,
  type StudioProps,
  type Turn,
} from './model';

const PERSON_BUBBLE =
  'bg-foreground/[0.06] ms-auto flex max-w-[85%] flex-col gap-2 rounded-2xl px-3.5 py-2.5 text-sm';

const NO_TURNS: Turn[] = [];

function PersonBubble({ turn }: { turn: PersonTurn }) {
  const files = FILES.filter((file) => turn.files.includes(file.id));

  return (
    <div className={PERSON_BUBBLE}>
      {turn.quote !== null && (
        <blockquote className='border-primary/60 text-muted-foreground line-clamp-3 border-s-2 ps-2.5 text-[13px]'>
          {turn.quote}
        </blockquote>
      )}
      <p className='whitespace-pre-wrap'>{turn.text}</p>
      {files.map((file) => (
        <span
          key={file.id}
          className='text-muted-foreground flex items-center gap-1.5 text-xs'
        >
          <FileTextIcon className='size-3.5 shrink-0' />
          {file.name}
        </span>
      ))}
    </div>
  );
}

type ModelAnswerProps = {
  turn: ModelTurn;
  onOpen: (version: number) => void;
};

function ModelAnswer({ turn, onOpen }: ModelAnswerProps) {
  const { version } = turn;

  return (
    <div className='flex flex-col items-start gap-2 text-sm'>
      <Markdown>{turn.text}</Markdown>
      {version !== undefined && (
        <Button variant='outline' size='sm' onClick={() => onOpen(version)}>
          <FileTextIcon />
          Open version {version}
        </Button>
      )}
    </div>
  );
}

function EmptyThread({ studio, setStudio }: StudioProps) {
  function applySuggestion(draft: string) {
    setStudio((current) => send({ ...current, draft }));
  }

  return (
    <div className='flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-y-auto px-6 text-center'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-lg font-semibold text-balance'>
          What should change on the page?
        </h2>
        <p className='text-muted-foreground text-[13px]'>
          This chat reads the canvas and files of {projectNameOf(studio)}.
        </p>
      </div>
      <div className='flex flex-wrap justify-center gap-2'>
        {SUGGESTIONS.map((suggestion) => (
          <Button
            key={suggestion}
            variant='outline'
            onClick={() => applySuggestion(suggestion)}
          >
            {suggestion}
          </Button>
        ))}
      </div>
    </div>
  );
}

function Conversation({
  turns,
  studio,
  setStudio,
}: StudioProps & { turns: Turn[] }) {
  function open(version: number) {
    setStudio((current) => showVersion(current, version));
  }

  return (
    <ChatContainerRoot className='min-h-0 flex-1'>
      <ChatContainerContent className='mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-4'>
        {turns.map((turn, index) => (
          <div key={index} className='flex flex-col'>
            {turn.author === 'person' && <PersonBubble turn={turn} />}
            {turn.author === 'model' && (
              <ModelAnswer turn={turn} onOpen={open} />
            )}
          </div>
        ))}
        {studio.stream && (
          <p className='text-sm leading-relaxed'>
            {streamedTextOf(studio)}{' '}
            <span className='relative'>
              <StreamCaret />
            </span>
          </p>
        )}
      </ChatContainerContent>
    </ChatContainerRoot>
  );
}

export function Thread({ studio, setStudio }: StudioProps) {
  const chat = currentChatOf(studio);
  const turns = chat?.turns ?? NO_TURNS;
  const isEmpty = turns.length === 0;

  function openSide() {
    setStudio((current) => ({ ...current, isSideOpen: true }));
  }

  function openCanvas() {
    setStudio((current) => ({ ...current, isCanvasOpen: true }));
  }

  return (
    <>
      <header className='flex h-12 shrink-0 items-center gap-2 px-3 @3xl:px-5'>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Open projects and files'
          onClick={openSide}
          className='@3xl:hidden'
        >
          <PanelLeftIcon />
        </Button>
        <div className='flex min-w-0 flex-1 flex-col leading-tight'>
          <h1 className='truncate text-[13px] font-medium'>{chat?.title}</h1>
          <p className='text-muted-foreground truncate text-xs'>
            {projectNameOf(studio)}
          </p>
        </div>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Open the canvas'
          onClick={openCanvas}
          className='@6xl:hidden'
        >
          <PanelRightIcon />
        </Button>
      </header>
      {isEmpty && <EmptyThread studio={studio} setStudio={setStudio} />}
      {!isEmpty && (
        <Conversation turns={turns} studio={studio} setStudio={setStudio} />
      )}
      <Composer studio={studio} setStudio={setStudio} />
    </>
  );
}

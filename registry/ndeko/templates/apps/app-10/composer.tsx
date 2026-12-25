'use client';

import {
  ChevronDownIcon,
  FileTextIcon,
  PaperclipIcon,
  TextQuoteIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { buttonVariants } from '@/registry/ndeko/ui/button';
import {
  PromptInput,
  PromptInputActions,
  PromptInputSubmit,
  PromptInputTextarea,
} from '@/registry/ndeko/ui/chat-prompt-input';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';

import { FILES, MODELS } from './data';
import {
  canSend,
  modelOf,
  projectFilesOf,
  send,
  stop,
  toggleFile,
  type StudioProps,
} from './model';

const TAG =
  'bg-foreground/[0.06] flex min-w-0 items-center gap-1.5 rounded-md py-1 ps-2 pe-1 text-xs [&>svg]:size-3.5 [&>svg]:shrink-0';

const TAG_CLOSE =
  'hover:bg-foreground/10 focus-visible:ring-ring/25 flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-[3px] [&>svg]:size-3';

function ModelMenu({ studio, setStudio }: StudioProps) {
  const model = modelOf(studio);
  const look = buttonVariants({ variant: 'ghost', size: 'sm' });

  function changeModel(id: string) {
    setStudio((current) => ({ ...current, model: id }));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(look, 'min-w-0')}
        aria-label={`Model: ${model.name}`}
      >
        <span className='truncate'>{model.name}</span>
        <ChevronDownIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-64'>
        <DropdownMenuRadioGroup value={model.id} onValueChange={changeModel}>
          {MODELS.map((candidate) => (
            <DropdownMenuRadioItem
              key={candidate.id}
              value={candidate.id}
              closeOnClick
              className='h-auto py-1.5'
            >
              <span className='flex min-w-0 flex-col'>
                <span>{candidate.name}</span>
                <span className='text-muted-foreground text-xs'>
                  {candidate.note}
                </span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function FileMenu({ studio, setStudio }: StudioProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={buttonVariants({ variant: 'ghost', size: 'icon-sm' })}
        aria-label='Attach project files'
      >
        <PaperclipIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-60'>
        {projectFilesOf(studio).map((file) => (
          <DropdownMenuCheckboxItem
            key={file.id}
            checked={studio.attached.includes(file.id)}
            onCheckedChange={() =>
              setStudio((current) => toggleFile(current, file.id))
            }
          >
            {file.name}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Attachments({ studio, setStudio }: StudioProps) {
  const { quote } = studio;
  const files = FILES.filter((file) => studio.attached.includes(file.id));
  const isEmpty = quote === null && files.length === 0;

  function removeQuote() {
    setStudio((current) => ({ ...current, quote: null }));
  }

  if (isEmpty) {
    return null;
  }
  return (
    <ul
      aria-label='Sent with your message'
      className='flex flex-wrap gap-1.5 px-1 pb-1'
    >
      {quote !== null && (
        <li className={TAG}>
          <TextQuoteIcon />
          <span className='max-w-56 truncate'>{quote}</span>
          <button
            type='button'
            aria-label='Remove the passage'
            onClick={removeQuote}
            className={TAG_CLOSE}
          >
            <XIcon />
          </button>
        </li>
      )}
      {files.map((file) => (
        <li key={file.id} className={TAG}>
          <FileTextIcon />
          <span className='truncate'>{file.name}</span>
          <button
            type='button'
            aria-label={`Remove ${file.name}`}
            onClick={() => setStudio((current) => toggleFile(current, file.id))}
            className={TAG_CLOSE}
          >
            <XIcon />
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Composer({ studio, setStudio }: StudioProps) {
  function changeDraft(draft: string) {
    setStudio((current) => ({ ...current, draft }));
  }

  return (
    <div className='mx-auto w-full max-w-2xl shrink-0 px-4 pb-3'>
      <PromptInput
        value={studio.draft}
        onValueChange={changeDraft}
        onSubmit={() => setStudio(send)}
        isLoading={studio.stream !== null}
      >
        <Attachments studio={studio} setStudio={setStudio} />
        <PromptInputTextarea
          aria-label='Message'
          placeholder='Ask for a change'
        />
        <PromptInputActions className='justify-between gap-2 pt-1'>
          <div className='flex min-w-0 items-center gap-1'>
            <FileMenu studio={studio} setStudio={setStudio} />
            <ModelMenu studio={studio} setStudio={setStudio} />
          </div>
          <PromptInputSubmit
            onStop={() => setStudio(stop)}
            canSubmit={canSend(studio)}
          />
        </PromptInputActions>
      </PromptInput>
      <p className='text-muted-foreground pt-2 text-center text-xs'>
        Fictional models, scripted answers.
      </p>
    </div>
  );
}

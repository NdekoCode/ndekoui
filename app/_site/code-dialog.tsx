'use client';

import Link from 'next/link';
import { useState } from 'react';

import { installCommandOf } from '@/lib/site';
import {
  ArrowRightIcon,
  BookOpenIcon,
  CodeIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/registry/ndeko/ui/dialog';
import { Skeleton } from '@/registry/ndeko/ui/skeleton';

import { CopyButton } from './copy-button';
import { OpenInMenu } from './open-in/open-in-menu';

type CodeFile = {
  label: string;
  source: string;
  html: string;
};

type LoadedItem = {
  files: CodeFile[];
  componentApiHtml: string | null;
};

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

type CodeDialogProps = {
  title: string;
  description: string;
  itemName: string;
  /** The page of an item that has one, with every example and the props. */
  pageHref?: string;
};

const CODE_SURFACE =
  'relative rounded-xl bg-[hsl(240_6%_8%)] p-4 text-[13px] leading-relaxed ring-1 ring-white/10';

const CODE_HEIGHT = 'max-h-[55dvh] overflow-auto';

/** Shorter, so the props under the code are in sight. */
const CODE_HEIGHT_ABOVE_PROPS = 'max-h-[38dvh] overflow-auto';

const COMPONENT_API = [
  'text-muted-foreground flex flex-col gap-3 text-[13px] leading-relaxed',
  '[&_h4]:text-foreground [&_h4]:font-medium [&_h4:not(:first-child)]:mt-3',
  '[&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4',
  '[&_code]:bg-foreground/[0.06] [&_code]:rounded-sm [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-xs',
  '[&>div]:border-border [&>div]:overflow-x-auto [&>div]:rounded-xl [&>div]:border',
  '[&_table]:w-full [&_table]:min-w-lg [&_tbody]:text-foreground',
  '[&_tr:not(:first-child)]:border-border [&_tr:not(:first-child)]:border-t [&_tbody_tr:first-child]:border-border [&_tbody_tr:first-child]:border-t',
  '[&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-[450]',
  '[&_td]:px-3 [&_td]:py-2 [&_td]:align-top',
].join(' ');

const FULL_DOCS_LINK =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/25 ms-auto inline-flex items-center gap-1 rounded-md px-1 text-[13px] transition-colors outline-none focus-visible:ring-[3px] [&_svg]:size-3.5';

const SKELETON_WIDTHS = ['w-2/3', 'w-1/2', 'w-5/6', 'w-1/3', 'w-3/4', 'w-2/5'];

function isCodeFile(value: unknown): value is CodeFile {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  const hasLabel = typeof candidate.label === 'string';
  const hasSource = typeof candidate.source === 'string';
  const hasHtml = typeof candidate.html === 'string';
  return hasLabel && hasSource && hasHtml;
}

function filesOf(payload: unknown): CodeFile[] {
  if (typeof payload !== 'object' || payload === null) {
    return [];
  }
  const files = (payload as { files?: unknown }).files;
  if (!Array.isArray(files)) {
    return [];
  }
  return files.filter(isCodeFile);
}

function componentApiHtmlOf(payload: unknown) {
  if (typeof payload !== 'object' || payload === null) {
    return null;
  }
  const html = (payload as { componentApiHtml?: unknown }).componentApiHtml;
  if (typeof html !== 'string') {
    return null;
  }
  return html;
}

async function fetchItem(itemName: string): Promise<LoadedItem> {
  const response = await fetch(`/code/${encodeURIComponent(itemName)}`);
  if (!response.ok) {
    throw new Error(`The code of ${itemName} answered ${response.status}`);
  }
  const payload: unknown = await response.json();
  return {
    files: filesOf(payload),
    componentApiHtml: componentApiHtmlOf(payload),
  };
}

function CodeLoading() {
  return (
    <div
      className='flex flex-col gap-2.5 py-1'
      aria-busy='true'
      aria-label='Loading the code'
    >
      {SKELETON_WIDTHS.map((width) => (
        <Skeleton key={width} className={`h-3 bg-white/10 ${width}`} />
      ))}
    </div>
  );
}

function CodeError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className='flex flex-col items-start gap-3 py-2 text-white/80'>
      <p>The code could not load. Check your connection, then try again.</p>
      <Button variant='outline' size='sm' onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

function CodeFiles({ files }: { files: CodeFile[] }) {
  const hasSeveralFiles = files.length > 1;
  return (
    <div className='flex flex-col gap-6'>
      {files.map((file) => (
        <div key={file.label} className='relative flex flex-col gap-2'>
          <div className='flex items-center justify-between gap-2 text-white/60'>
            {hasSeveralFiles && (
              <p className='font-mono text-[11px]'>{file.label}</p>
            )}
            <div className='ms-auto'>
              <CopyButton value={file.source} label={`Copy ${file.label}`} />
            </div>
          </div>
          <div
            className='font-mono [&_pre]:!bg-transparent'
            dangerouslySetInnerHTML={{ __html: file.html }}
          />
        </div>
      ))}
    </div>
  );
}

/** A tile on a phone has room for two labels and the title, without the icons. */
const ICON_WHERE_IT_FITS = 'hidden @sm/tile-header:block';

function codeIconClassOf(pageHref: string | undefined) {
  if (pageHref) {
    return ICON_WHERE_IT_FITS;
  }
  return undefined;
}

type DocsButtonProps = {
  href: string;
  title: string;
};

function DocsButton({ href, title }: DocsButtonProps) {
  return (
    <Button
      variant='outline'
      size='sm'
      nativeButton={false}
      render={<Link href={href} />}
      aria-label={`Docs of ${title}`}
    >
      <BookOpenIcon className={ICON_WHERE_IT_FITS} />
      Docs
    </Button>
  );
}

type ComponentApiProps = {
  /** Null while the item loads, and for an item without props. */
  html: string | null;
  pageHref: string;
};

/** The props of the item, as its page lists them, and the way to that page. */
function ComponentApi({ html, pageHref }: ComponentApiProps) {
  return (
    <section className='flex min-w-0 flex-col gap-3'>
      <div className='flex items-center gap-3'>
        {html && <h3 className='text-sm font-semibold'>Component API</h3>}
        <Link href={pageHref} className={FULL_DOCS_LINK}>
          Open the full docs
          <ArrowRightIcon />
        </Link>
      </div>
      {html && (
        <div
          className={COMPONENT_API}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </section>
  );
}

function codeHeightOf(pageHref: string | undefined) {
  if (pageHref) {
    return CODE_HEIGHT_ABOVE_PROPS;
  }
  return CODE_HEIGHT;
}

/** Shows an item's install command and loads its highlighted code only when opened. */
export function CodeDialog({
  title,
  description,
  itemName,
  pageHref,
}: CodeDialogProps) {
  const [status, setStatus] = useState<LoadStatus>('idle');
  const [files, setFiles] = useState<CodeFile[]>([]);
  const [componentApiHtml, setComponentApiHtml] = useState<string | null>(null);
  const installCommand = installCommandOf(itemName);

  async function load() {
    setStatus('loading');
    try {
      const loaded = await fetchItem(itemName);
      setFiles(loaded.files);
      setComponentApiHtml(loaded.componentApiHtml);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }

  function loadOnFirstOpen(isOpen: boolean) {
    const needsLoad = status === 'idle';
    if (isOpen && needsLoad) {
      load();
    }
  }

  return (
    <div className='flex shrink-0 items-center gap-1'>
      <OpenInMenu title={title} itemName={itemName} />
      {pageHref && <DocsButton href={pageHref} title={title} />}
      <Dialog onOpenChange={loadOnFirstOpen}>
        <DialogTrigger
          render={<Button variant='outline' size='sm' />}
          aria-label={`Code of ${title}`}
        >
          <CodeIcon className={codeIconClassOf(pageHref)} />
          Code
        </DialogTrigger>
        <DialogContent className='max-w-3xl'>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <div className='bg-foreground/[0.04] flex items-center gap-2 rounded-lg py-1 pr-1 pl-3'>
            <code className='text-muted-foreground min-w-0 flex-1 truncate font-mono text-xs'>
              {installCommand}
            </code>
            <CopyButton value={installCommand} label='Copy install command' />
          </div>
          <div className={CODE_SURFACE}>
            <div className={codeHeightOf(pageHref)}>
              {status === 'loading' && <CodeLoading />}
              {status === 'error' && <CodeError onRetry={load} />}
              {status === 'ready' && <CodeFiles files={files} />}
            </div>
          </div>
          {pageHref && (
            <ComponentApi html={componentApiHtml} pageHref={pageHref} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

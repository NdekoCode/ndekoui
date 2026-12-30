'use client';

import type { ReactNode } from 'react';

import { AppTile, CELL_LINK } from '@/app/_home/editor-grid';
import { TRAY, TRAY_CELL } from '@/app/_site/tray';
import { MCP_URL } from '@/app/mcp/_shared/mcp-config';
import { ArrowRightIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import { useClientChoice } from './client-choice';
import { FEATURED_CLIENTS, type ClientSetup } from './clients';
import { CopyField } from './copy-field';

const CELL = cn(CELL_LINK, 'w-full text-start');

type ClientCellProps = {
  client: ClientSetup;
  children: ReactNode;
};

/** A client with an install link opens it; the others select their steps further down the page. */
function ClientCell({ client, children }: ClientCellProps) {
  const { showClient } = useClientChoice();

  if (client.installLink) {
    return (
      <a href={client.installLink} className={CELL}>
        {children}
      </a>
    );
  }
  return (
    <button
      type='button'
      onClick={() => showClient(client.id)}
      className={CELL}
    >
      {children}
    </button>
  );
}

/** The clients people ask for most, one cell each, and the server address for the rest. */
export function HeroActions() {
  return (
    <ul className={cn(TRAY, 'grid grid-cols-2 gap-1.5 md:grid-cols-3')}>
      {FEATURED_CLIENTS.map((client) => (
        <li key={client.id}>
          <ClientCell client={client}>
            <AppTile client={client} />
            <span className='flex items-center gap-1 text-sm font-medium'>
              {`Add to ${client.name}`}
              <ArrowRightIcon className='size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 max-sm:hidden' />
            </span>
          </ClientCell>
        </li>
      ))}
      <li
        className={cn(
          TRAY_CELL,
          'col-span-full flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-4'
        )}
      >
        <p className='text-muted-foreground text-sm text-pretty'>
          <span className='text-foreground font-medium'>
            Using an app that is not listed?
          </span>
          {' Add it as a remote server over Streamable HTTP, with no sign-in.'}
        </p>
        <CopyField value={MCP_URL} label='Copy the server URL' />
      </li>
    </ul>
  );
}

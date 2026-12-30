import { TRAY, TRAY_CELL } from '@/app/_site/tray';
import {
  PROMPTS,
  TOOLS,
  type PromptSummary,
  type ToolSummary,
} from '@/app/mcp/_shared/tool-catalogue';
import { cn } from '@/registry/ndeko/lib/utils';

/** An odd last tile takes the whole row, so the tray never ends on a hole. */
const TILE = cn(TRAY_CELL, 'flex flex-col gap-4 p-5 sm:last:odd:col-span-full');

const TILES = cn(TRAY, 'grid gap-1.5 sm:grid-cols-2');

function ToolTile({ tool }: { tool: ToolSummary }) {
  return (
    <li className={TILE}>
      <div className='flex flex-col gap-1'>
        <h3 className='font-mono text-sm font-medium'>{tool.name}</h3>
        <p className='text-muted-foreground text-[13px] text-pretty'>
          {tool.summary}
        </p>
      </div>
      <dl className='mt-auto grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-xs'>
        <dt className='text-muted-foreground'>Takes</dt>
        <dd>{tool.takes}</dd>
        <dt className='text-muted-foreground'>Returns</dt>
        <dd>{tool.returns}</dd>
      </dl>
    </li>
  );
}

function PromptTile({ prompt }: { prompt: PromptSummary }) {
  return (
    <li className={TILE}>
      <div className='flex flex-col gap-1'>
        <h3 className='text-sm font-medium'>{prompt.title}</h3>
        <p className='text-muted-foreground text-[13px] text-pretty'>
          {prompt.description}
        </p>
      </div>
      <dl className='mt-auto grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-xs'>
        <dt className='text-muted-foreground'>Name</dt>
        <dd className='font-mono'>{prompt.name}</dd>
        <dt className='text-muted-foreground'>Asks for</dt>
        <dd>{prompt.takes}</dd>
      </dl>
    </li>
  );
}

export function ToolList() {
  return (
    <div className='flex flex-col gap-10'>
      <ul className={TILES}>
        {TOOLS.map((tool) => (
          <ToolTile key={tool.name} tool={tool} />
        ))}
      </ul>
      <div className='flex flex-col gap-3'>
        <h3 className='px-5 text-base font-medium'>
          Prompts that come with it
        </h3>
        <ul className={TILES}>
          {PROMPTS.map((prompt) => (
            <PromptTile key={prompt.name} prompt={prompt} />
          ))}
        </ul>
      </div>
    </div>
  );
}

import {
  FolderIcon,
  HomeIcon,
  InboxIcon,
  LockIcon,
} from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Swap } from '@/registry/ndeko/ui/chat-motion';

import {
  ADDRESS_HOST,
  FALLBACK_PERSON,
  FALLBACK_WORKSPACE,
  initialOf,
  projectsOf,
  shownOr,
} from './data';
import { slugOf } from './rules';

const NAV_ROW =
  'text-muted-foreground flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px]';

function addressOf(workspace: string) {
  const slug = slugOf(workspace) || 'your-workspace';
  return `${slug}.${ADDRESS_HOST}`;
}

type WorkspaceViewProps = {
  workspace: string;
  person: string;
  color: string;
  team: string;
};

export function WorkspaceView({
  workspace,
  person,
  color,
  team,
}: WorkspaceViewProps) {
  const workspaceName = shownOr(workspace, FALLBACK_WORKSPACE);
  const personName = shownOr(person, FALLBACK_PERSON);
  const initial = initialOf(workspaceName);

  return (
    <div className='bg-card hairline-ring ring-border w-full max-w-2xl overflow-hidden rounded-xl shadow-lg shadow-black/5'>
      <div className='flex items-center gap-3 px-4 py-3'>
        <div className='bg-foreground/[0.05] text-muted-foreground mx-auto flex max-w-full min-w-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs'>
          <LockIcon className='size-3 shrink-0' />
          <span className='truncate'>{addressOf(workspace)}</span>
        </div>
      </div>
      <div className='grid min-h-80 sm:grid-cols-[12rem_minmax(0,1fr)]'>
        <div className='bg-sidebar hidden flex-col gap-1 p-3 sm:flex'>
          <div className='flex items-center gap-2 px-1 pb-3'>
            <span
              style={{ backgroundColor: color }}
              className='flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-semibold text-white transition-colors duration-200'
            >
              <Swap swapKey={initial}>{initial}</Swap>
            </span>
            <span className='truncate text-[13px] font-semibold'>
              {workspaceName}
            </span>
          </div>
          <span className={NAV_ROW}>
            <HomeIcon className='size-4' />
            Home
          </span>
          <span className={NAV_ROW}>
            <InboxIcon className='size-4' />
            Inbox
          </span>
          <div className='mt-auto flex items-center gap-2 px-1 pt-6'>
            <Avatar seed={personName} className='size-6' />
            <span className='text-muted-foreground truncate text-xs'>
              {personName}
            </span>
          </div>
        </div>
        <div className='flex min-w-0 flex-col gap-4 p-5'>
          <div className='min-w-0'>
            <p className='truncate text-base font-semibold'>{workspaceName}</p>
            <p className='text-muted-foreground truncate text-xs'>
              {`${team} team, owned by ${personName}`}
            </p>
          </div>
          <div className='flex flex-col gap-2'>
            {projectsOf(team).map((project) => (
              <div
                key={project}
                className='bg-foreground/[0.035] flex items-center gap-3 rounded-lg p-3 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0'
              >
                <span
                  style={{ backgroundColor: color }}
                  className='flex size-7 shrink-0 items-center justify-center rounded-md text-white transition-colors duration-200'
                >
                  <FolderIcon className='size-3.5' />
                </span>
                <span className='truncate text-[13px] font-medium'>
                  {project}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

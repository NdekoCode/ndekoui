'use client';

import { StepSwap } from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Wash } from '@/registry/ndeko/ui/wash';

import { SCENES, type Scene, type Step } from './data';

type SceneCardProps = {
  scene: Scene;
};

function SceneCard({ scene }: SceneCardProps) {
  return (
    <div className='bg-card hairline-ring ring-border flex w-full max-w-sm flex-col gap-3 rounded-xl p-4 shadow-md shadow-black/5'>
      <p className='text-[13px] font-semibold'>{scene.cardTitle}</p>
      {scene.rows.map((row) => (
        <div
          key={row.label}
          className='bg-foreground/[0.035] flex items-center gap-3 rounded-lg p-3'
        >
          <Avatar seed={row.label} className='size-7' />
          <span className='min-w-0 flex-1 truncate text-[13px]'>
            {row.label}
          </span>
          <span className='text-muted-foreground shrink-0 text-xs'>
            {row.state}
          </span>
        </div>
      ))}
    </div>
  );
}

type FlowAsideProps = {
  step: Step;
};

export function FlowAside({ step }: FlowAsideProps) {
  const scene = SCENES[step];

  return (
    <aside className='bg-sidebar relative isolate hidden overflow-hidden rounded-2xl p-10 lg:flex lg:flex-col lg:justify-center'>
      <Wash shape='cover' />
      <StepSwap stepKey={scene.key}>
        <div className='mx-auto flex w-full max-w-md flex-col gap-8'>
          <div className='flex flex-col gap-2'>
            <p className='text-2xl font-semibold text-balance'>{scene.title}</p>
            <p className='text-muted-foreground text-sm text-pretty'>
              {scene.line}
            </p>
          </div>
          <SceneCard scene={scene} />
        </div>
      </StepSwap>
    </aside>
  );
}

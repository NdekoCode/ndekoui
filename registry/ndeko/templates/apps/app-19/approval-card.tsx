'use client';

import { HandIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';

import type { Approval } from './model';

type ApprovalCardProps = {
  approval: Approval;
  onAllow: () => void;
  onRefuse: () => void;
};

export function ApprovalCard({
  approval,
  onAllow,
  onRefuse,
}: ApprovalCardProps) {
  return (
    <section
      aria-label='Your answer is needed'
      className='bg-warning/10 flex flex-col gap-3 rounded-xl p-4 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none starting:translate-y-2 starting:opacity-0'
    >
      <div className='flex items-center gap-2'>
        <HandIcon className='text-warning-foreground size-4 shrink-0' />
        <h3 className='text-sm font-medium'>{approval.title}</h3>
      </div>
      <ul className='flex flex-col gap-1'>
        {approval.details.map((detail) => (
          <li key={detail} className='truncate text-[13px]'>
            {detail}
          </li>
        ))}
      </ul>
      <div className='flex flex-wrap gap-2'>
        <Button aria-keyshortcuts='A' onClick={onAllow}>
          {approval.yes}
        </Button>
        <Button variant='outline' aria-keyshortcuts='S' onClick={onRefuse}>
          Skip this step
        </Button>
      </div>
    </section>
  );
}

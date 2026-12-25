'use client';

import { toast } from 'sonner';

import { Avatar } from '@/registry/ndeko/ui/avatar';

const STAGE =
  'bg-card hairline-ring ring-border w-full min-w-0 max-w-64 rounded-xl p-1.5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export const FACE_TRIGGER =
  'hover:bg-foreground/5 data-popup-open:bg-foreground/5 focus-visible:ring-ring/25 flex h-11 w-full min-w-0 items-center gap-2.5 rounded-md px-1.5 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px]';

export const FACE_CHEVRON = 'text-muted-foreground size-3.5 shrink-0';

export function notice(text: string) {
  return () => {
    toast(text);
  };
}

type FaceStageProps = {
  children: React.ReactNode;
};

export function FaceStage({ children }: FaceStageProps) {
  return <div className={STAGE}>{children}</div>;
}

type FaceProps = {
  name: string;
  hint: string;
  children?: React.ReactNode;
};

export function Face({ name, hint, children }: FaceProps) {
  return (
    <>
      <span className='relative flex shrink-0'>
        <Avatar className='size-7' seed={name} />
        {children}
      </span>
      <span className='flex min-w-0 flex-1 flex-col'>
        <span className='truncate text-[13px] font-medium'>{name}</span>
        <span className='text-muted-foreground truncate text-xs'>{hint}</span>
      </span>
    </>
  );
}

import { InboxIcon, UmbrellaIcon } from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';

import { OLD_MAILS, PRODUCT_NAME, type Stage } from './data';

function linkLabelOf(stage: Stage) {
  if (stage === 'done') {
    return 'Link already used';
  }
  return 'Choose a new password';
}

function unreadOf(stage: Stage) {
  if (stage === 'sent') {
    return '1 unread';
  }
  return 'All read';
}

type InboxWindowProps = {
  stage: Stage;
  email: string;
  onOpenLink: () => void;
};

export function InboxWindow({ stage, email, onOpenLink }: InboxWindowProps) {
  const hasArrived = stage !== 'forgot';
  const isLive = stage === 'sent';

  return (
    <section
      aria-label='Your inbox'
      className='bg-card hairline-ring ring-border flex w-full max-w-lg flex-col overflow-hidden rounded-xl shadow-md shadow-black/5'
    >
      <div className='flex items-center gap-2 px-4 pt-4 pb-2'>
        <InboxIcon className='text-muted-foreground size-4' />
        <h2 className='text-[13px] font-semibold'>Inbox</h2>
        <span
          aria-live='polite'
          className='text-muted-foreground ml-auto text-xs'
        >
          {unreadOf(stage)}
        </span>
      </div>
      <Fold open={hasArrived}>
        <article className='bg-primary/[0.05] flex flex-col gap-4 px-4 py-4'>
          <div className='flex items-center gap-3'>
            <span
              aria-hidden='true'
              className='keycap-3d text-primary-ink flex size-9 shrink-0 items-center justify-center rounded-lg'
            >
              <UmbrellaIcon className='size-4' />
            </span>
            <div className='min-w-0 flex-1'>
              <p className='text-[13px] font-semibold'>{PRODUCT_NAME}</p>
              <p className='text-muted-foreground truncate text-xs'>
                {`To ${email}`}
              </p>
            </div>
            <span className='text-muted-foreground text-xs'>Just now</span>
          </div>
          <div className='flex flex-col gap-1.5'>
            <p className='text-sm font-semibold'>Choose a new password</p>
            <p className='text-muted-foreground text-[13px] text-pretty'>
              {`You asked to reset the password of your ${PRODUCT_NAME} account. If it was someone else, you can ignore this email and nothing changes.`}
            </p>
          </div>
          <Button
            size='lg'
            disabled={!isLive}
            onClick={onOpenLink}
            className='w-fit'
          >
            {linkLabelOf(stage)}
          </Button>
        </article>
      </Fold>
      <ul className='hairline-divide-y divide-border'>
        {OLD_MAILS.map((mail) => (
          <li key={mail.subject} className='flex items-center gap-3 px-4 py-3'>
            <Avatar seed={mail.sender} />
            <div className='min-w-0 flex-1'>
              <p className='truncate text-[13px]'>{mail.sender}</p>
              <p className='text-muted-foreground truncate text-xs'>
                {mail.subject}
              </p>
            </div>
            <span className='text-muted-foreground shrink-0 text-xs'>
              {mail.time}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

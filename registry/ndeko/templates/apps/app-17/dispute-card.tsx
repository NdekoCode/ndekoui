'use client';

import { SendIcon, UndoIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';

import { PROOFS } from './data';
import {
  documentsOf,
  proofsOf,
  withProofsSent,
  withProofToggled,
  type DeskProps,
  type Dispute,
} from './model';

type DisputeCardProps = DeskProps & {
  dispute: Dispute;
};

export function DisputeCard({ dispute, desk, setDesk }: DisputeCardProps) {
  const proofs = proofsOf(desk);
  const isOpen = dispute.stage === 'open';
  const isSent = dispute.stage === 'sent';
  const isAccepted = dispute.stage === 'accepted';

  function toggleProof(proof: string) {
    setDesk((current) => withProofToggled(current, proof));
  }

  function askToAccept() {
    setDesk((current) => ({ ...current, isAccepting: true }));
  }

  return (
    <section
      aria-label='Dispute'
      className='bg-foreground/[0.03] flex flex-col gap-3 rounded-lg p-3'
    >
      <div>
        <h3 className='text-sm font-medium'>{dispute.reason}</h3>
        {isOpen && (
          <p className='text-warning-foreground text-xs'>{dispute.due}</p>
        )}
        {isSent && (
          <p className='text-muted-foreground text-xs'>
            {documentsOf(dispute.sent)} sent, the bank decides within 2 weeks
          </p>
        )}
        {isAccepted && (
          <p className='text-muted-foreground text-xs'>
            You accepted it, the customer has the money back
          </p>
        )}
      </div>
      {isOpen && (
        <>
          <fieldset className='flex flex-col gap-2.5'>
            <legend className='text-muted-foreground mb-2 text-xs'>
              What you can show
            </legend>
            {PROOFS.map((proof) => (
              <label
                key={proof}
                className='flex cursor-pointer items-center gap-2.5 text-[13px]'
              >
                <Checkbox
                  checked={proofs.includes(proof)}
                  onCheckedChange={() => toggleProof(proof)}
                />
                {proof}
              </label>
            ))}
          </fieldset>
          <div className='flex flex-wrap gap-2'>
            <Button
              variant='outline'
              size='sm'
              disabled={proofs.length === 0}
              onClick={() => setDesk(withProofsSent)}
            >
              <SendIcon />
              Send the answer
            </Button>
            <Button
              variant='ghost'
              size='sm'
              className='text-destructive-ink'
              onClick={askToAccept}
            >
              <UndoIcon />
              Accept and refund
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

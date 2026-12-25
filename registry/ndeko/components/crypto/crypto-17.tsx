'use client';

import { useState } from 'react';

import { SignatureIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { MorphButton } from '@/registry/ndeko/ui/morph-button';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import {
  DetailRow,
  Outcome,
  Panel,
  morphStateOf,
  useWork,
} from './_parts/panel';

const SEND_MS = 1400;

const NEEDED = 3;

const PLACES = Array.from({ length: NEEDED }, (_, place) => place);

type Vote = 'approved' | 'refused' | 'waiting';

type Signer = {
  name: string;
  role: string;
  vote: Vote;
};

const YOU: Signer = { name: 'You', role: 'Treasurer', vote: 'waiting' };

const OTHERS: readonly Signer[] = [
  { name: 'Ines Varga', role: 'Founder', vote: 'approved' },
  { name: 'Tomas Lindqvist', role: 'Operations', vote: 'approved' },
  { name: 'Mara Oduya', role: 'Legal', vote: 'refused' },
  { name: 'Jun Aldana', role: 'Engineering', vote: 'refused' },
];

const VOTE_LABEL: Record<Vote, string> = {
  approved: 'Approved',
  refused: 'Refused',
  waiting: 'Waiting',
};

const VOTE_VARIANT = {
  approved: 'success',
  refused: 'destructive',
  waiting: 'secondary',
} as const;

type Verdict = 'waiting' | 'ready' | 'refused';

function countVotes(signers: readonly Signer[], vote: Vote) {
  return signers.filter((signer) => signer.vote === vote).length;
}

function verdictOf(signers: readonly Signer[]): Verdict {
  if (countVotes(signers, 'approved') >= NEEDED) {
    return 'ready';
  }
  const mostRefusals = signers.length - NEEDED;
  if (countVotes(signers, 'refused') > mostRefusals) {
    return 'refused';
  }
  return 'waiting';
}

function verdictWordsOf(verdict: Verdict, approvals: number) {
  if (verdict === 'ready') {
    return 'Enough approvals. Anyone of the group can send it.';
  }
  if (verdict === 'refused') {
    return 'Too many refusals. This payment is closed.';
  }
  const more = countOf(NEEDED - approvals, 'more approval');
  return `${more} needed before it can go out.`;
}

function tickClassOf(isFilled: boolean) {
  if (isFilled) {
    return 'bg-success h-1.5 flex-1 rounded-full transition-colors duration-200';
  }
  return 'bg-foreground/10 h-1.5 flex-1 rounded-full transition-colors duration-200';
}

export default function Crypto17() {
  const [mine, setMine] = useState<Vote>('waiting');
  const [isSent, setIsSent] = useState(false);
  const sending = useWork(SEND_MS, () => setIsSent(true));
  const signers = [{ ...YOU, vote: mine }, ...OTHERS];
  const approvals = countVotes(signers, 'approved');
  const verdict = verdictOf(signers);
  const hasVoted = mine !== 'waiting';

  function restart() {
    setMine('waiting');
    setIsSent(false);
  }

  if (isSent) {
    return (
      <Panel title='Payment 118'>
        <Outcome
          tone='success'
          title='The payment is on its way'
          text={`420 OXD to Studio rent, approved by ${approvals} people.`}
        >
          <Button type='button' variant='outline' onClick={restart}>
            Open the request again
          </Button>
        </Outcome>
      </Panel>
    );
  }

  return (
    <Panel
      title='Payment 118'
      hint='Asked by Ines Varga this morning'
      action={<TokenMark seed='OXD' badge='tarnway' />}
    >
      <div className='flex flex-col gap-2'>
        <DetailRow label='Amount'>420 OXD</DetailRow>
        <DetailRow label='To'>Studio rent</DetailRow>
        <DetailRow label='Reason'>January rent</DetailRow>
      </div>
      <div className='flex flex-col gap-2'>
        <div className='flex items-baseline justify-between text-[13px]'>
          <span className='font-medium'>Approvals</span>
          <span className='text-muted-foreground tabular-nums'>
            {approvals} of {NEEDED}
          </span>
        </div>
        <div aria-hidden='true' className='flex gap-1'>
          {PLACES.map((place) => (
            <span key={place} className={tickClassOf(place < approvals)} />
          ))}
        </div>
        <p aria-live='polite' className='text-muted-foreground text-xs'>
          {verdictWordsOf(verdict, approvals)}
        </p>
      </div>
      <ul className='flex flex-col gap-3'>
        {signers.map((signer) => (
          <li key={signer.name} className='flex items-center gap-3'>
            <Avatar seed={signer.name} className='size-7' />
            <div className='flex min-w-0 flex-1 flex-col'>
              <span className='truncate text-[13px] font-medium'>
                {signer.name}
              </span>
              <span className='text-muted-foreground truncate text-xs'>
                {signer.role}
              </span>
            </div>
            <Badge variant={VOTE_VARIANT[signer.vote]}>
              {VOTE_LABEL[signer.vote]}
            </Badge>
          </li>
        ))}
      </ul>
      {!hasVoted && (
        <div className='flex gap-2'>
          <Button
            type='button'
            variant='outline'
            size='lg'
            className='flex-1'
            onClick={() => setMine('refused')}
          >
            Refuse
          </Button>
          <Button
            type='button'
            size='lg'
            className='flex-1'
            onClick={() => setMine('approved')}
          >
            <SignatureIcon />
            Approve
          </Button>
        </div>
      )}
      {hasVoted && (
        <div className='flex gap-2'>
          <Button
            type='button'
            variant='outline'
            size='lg'
            disabled={sending.isWorking}
            onClick={() => setMine('waiting')}
          >
            Change my vote
          </Button>
          <MorphButton
            type='button'
            state={morphStateOf(sending.isWorking)}
            labels={{ idle: 'Send 420 OXD', busy: 'Sending', done: 'Sent' }}
            size='lg'
            className='flex-1'
            disabled={verdict !== 'ready'}
            onClick={sending.start}
          />
        </div>
      )}
    </Panel>
  );
}

'use client';

import { useId, useState } from 'react';

import {
  ChevronRightIcon,
  ShieldAlertIcon,
  ShieldBanIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Label } from '@/registry/ndeko/ui/label';

import { DetailRow, Outcome, Panel, orbToneOf } from './_parts/panel';
import { tokenOf, usdOf, valueOf } from './_parts/wallet';

const SITE = 'claim.pinecone-market.example';

const RAW =
  'approve(spender: trn17be1…q940c9, amount: unlimited)\nvalid until: never\nnetwork: tarnway';

const AT_RISK = usdOf(valueOf(tokenOf('TRN')));

const FINDINGS = [
  {
    title: 'It can take all your TRN',
    text: 'The request has no limit and no end date.',
  },
  {
    title: 'The site is 2 days old',
    text: 'It copies the name of an app you already use.',
  },
  {
    title: 'The receiver is unknown',
    text: 'None of your past transactions went there.',
  },
];

type Choice = 'open' | 'rejected' | 'signed';

function choiceTitleOf(isSigned: boolean) {
  if (isSigned) {
    return 'The request is signed';
  }
  return 'The request is rejected';
}

function choiceWordsOf(isSigned: boolean) {
  if (isSigned) {
    return 'This app can now move your TRN. Revoke the permission as soon as you can.';
  }
  return 'Nothing was signed. The site is blocked on this device.';
}

export default function Crypto20() {
  const checkId = useId();
  const [choice, setChoice] = useState<Choice>('open');
  const [accepts, setAccepts] = useState(false);
  const [showsRaw, setShowsRaw] = useState(false);
  const isSigned = choice === 'signed';

  function reopen() {
    setAccepts(false);
    setChoice('open');
  }

  if (choice !== 'open') {
    return (
      <Panel title='Signature request'>
        <Outcome
          tone={orbToneOf(!isSigned)}
          title={choiceTitleOf(isSigned)}
          text={choiceWordsOf(isSigned)}
        >
          <Button type='button' variant='outline' onClick={reopen}>
            Look at the request again
          </Button>
        </Outcome>
      </Panel>
    );
  }

  return (
    <Panel title='Signature request' hint={SITE}>
      <div
        role='alert'
        className='bg-destructive/10 flex flex-col gap-3 rounded-lg p-4'
      >
        <div className='text-destructive-ink flex items-center gap-2'>
          <ShieldAlertIcon className='size-5 shrink-0' />
          <p className='text-sm font-medium text-balance'>
            This request looks like a theft
          </p>
        </div>
        <ul className='flex flex-col gap-2.5'>
          {FINDINGS.map((finding) => (
            <li key={finding.title} className='flex flex-col'>
              <span className='text-[13px] font-medium'>{finding.title}</span>
              <span className='text-muted-foreground text-xs text-pretty'>
                {finding.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <DetailRow label='You could lose'>{AT_RISK}, illustrative</DetailRow>
      <div>
        <button
          type='button'
          aria-expanded={showsRaw}
          className='text-muted-foreground hover:text-foreground focus-visible:ring-ring/25 flex cursor-pointer items-center gap-1.5 rounded-sm text-xs transition-colors duration-150 outline-none focus-visible:ring-[3px]'
          onClick={() => setShowsRaw(!showsRaw)}
        >
          <ChevronRightIcon className='size-3.5 transition-[rotate] duration-150 in-aria-expanded:rotate-90' />
          What the site asked, word for word
        </button>
        <Fold open={showsRaw}>
          <pre className='bg-foreground/[0.04] mt-2 rounded-lg p-3 font-mono text-xs whitespace-pre-wrap'>
            {RAW}
          </pre>
        </Fold>
      </div>
      <Button
        type='button'
        size='lg'
        className='w-full'
        onClick={() => setChoice('rejected')}
      >
        <ShieldBanIcon />
        Reject and block the site
      </Button>
      <div className='flex flex-col gap-3'>
        <div className='flex items-start gap-2.5'>
          <Checkbox
            id={checkId}
            checked={accepts}
            onCheckedChange={setAccepts}
            className='mt-0.5'
          />
          <Label
            htmlFor={checkId}
            className='text-muted-foreground leading-snug font-normal'
          >
            I know this app and accept that it can take all my TRN.
          </Label>
        </div>
        <Button
          type='button'
          variant='destructive'
          className='w-full'
          disabled={!accepts}
          onClick={() => setChoice('signed')}
        >
          Sign anyway
        </Button>
      </div>
    </Panel>
  );
}

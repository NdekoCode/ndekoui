'use client';

import { useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  FilesIcon,
  MailPlusIcon,
  SendIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf, wordsOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';
import { MorphButton, type MorphState } from '@/registry/ndeko/ui/morph-button';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import {
  AccountPanel,
  ENTER,
  PANEL_FOOT,
  RoleSelect,
  isEmail,
  type OrgRole,
} from './_parts/account-kit';

const SEND_MS = 1300;

const TEAM_EMAILS = ['oskar@fernhollow.example', 'priya@fernhollow.example'];

const SAMPLE_LIST =
  'Tomas Reyle <tomas@fernhollow.example>, amara@fernhollow.example; juno.hask@quillmoor.example\npriya@fernhollow.example\nlena@fernhollow\ntomas@fernhollow.example';

const LINE =
  'flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1 px-4 py-1.5 sm:flex-nowrap sm:px-5';

const TITLE = 'Invite people';

const SUBTITLE = 'They join Fernhollow as soon as they accept';

type Verdict = 'ready' | 'on-team' | 'broken';

type Entry = {
  email: string;
  role: OrgRole;
};

type Phase = 'editing' | 'sending' | 'sent';

function verdictOf(email: string): Verdict {
  if (!isEmail(email)) {
    return 'broken';
  }
  if (TEAM_EMAILS.includes(email)) {
    return 'on-team';
  }
  return 'ready';
}

function addressesIn(chunk: string) {
  const bracketed = /<([^>]*)>/.exec(chunk);
  if (bracketed) {
    return [bracketed[1].trim()];
  }
  return wordsOf(chunk);
}

function addressesOf(text: string) {
  const chunks = text.toLowerCase().split(/[,;\n]/);
  return chunks.flatMap(addressesIn);
}

function withAdded(entries: Entry[], emails: string[], role: OrgRole) {
  const next = [...entries];
  for (const email of emails) {
    const isListed = next.some((entry) => entry.email === email);
    if (!isListed) {
      next.push({ email, role });
    }
  }
  return next;
}

function addedLineOf(typed: number, added: number) {
  if (typed === 0) {
    return 'Type or paste at least one email';
  }
  const repeated = typed - added;
  const addedText = countOf(added, 'address added', 'addresses added');
  if (repeated === 0) {
    return addedText;
  }
  const repeatedText = countOf(repeated, 'repeat skipped', 'repeats skipped');
  return `${addedText}, ${repeatedText}`;
}

function sendLabelsOf(ready: number): Record<MorphState, string> {
  const invitations = countOf(ready, 'invitation');
  return { idle: `Send ${invitations}`, busy: 'Sending', done: 'Sent' };
}

function morphOf(phase: Phase): MorphState {
  if (phase === 'sending') {
    return 'busy';
  }
  return 'idle';
}

function leftOutLineOf(leftOut: number) {
  if (leftOut === 0) {
    return 'Everyone on the list gets an email';
  }
  return countOf(leftOut, 'address is left out', 'addresses are left out');
}

type EntryLineProps = {
  entry: Entry;
  onRole: (role: OrgRole) => void;
  onRemove: () => void;
};

function EntryLine({ entry, onRole, onRemove }: EntryLineProps) {
  const { email, role } = entry;
  const verdict = verdictOf(email);

  return (
    <li className={cn(LINE, ENTER)}>
      <span title={email} className='min-w-0 flex-1 basis-40 truncate'>
        {email}
      </span>
      {verdict === 'ready' && (
        <RoleSelect
          value={role}
          label={`Role of ${email}`}
          onValueChange={onRole}
        />
      )}
      {verdict === 'on-team' && (
        <Badge variant='secondary'>Already a member</Badge>
      )}
      {verdict === 'broken' && (
        <Badge variant='destructive'>Not an email</Badge>
      )}
      <Button
        variant='ghost'
        size='icon-sm'
        className='text-muted-foreground'
        aria-label={`Remove ${email}`}
        onClick={onRemove}
      >
        <XIcon className='size-3.5' />
      </Button>
    </li>
  );
}

export default function AuthKit28() {
  const [draft, setDraft] = useState('');
  const [role, setRole] = useState<OrgRole>('member');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [notice, setNotice] = useState('');
  const [phase, setPhase] = useState<Phase>('editing');
  const { schedule } = useTimeouts();
  const readyEntries = entries.filter(
    (entry) => verdictOf(entry.email) === 'ready'
  );
  const ready = readyEntries.length;
  const leftOut = entries.length - ready;

  function add() {
    const emails = addressesOf(draft);
    const next = withAdded(entries, emails, role);
    const added = next.length - entries.length;
    setNotice(addedLineOf(emails.length, added));
    setEntries(next);
    setDraft('');
  }

  function addOnKey(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    const hasModifier = event.metaKey || event.ctrlKey;
    if (event.key === 'Enter' && hasModifier) {
      event.preventDefault();
      add();
    }
  }

  function changeRole(email: string, picked: OrgRole) {
    setEntries((current) =>
      current.map((entry) => {
        if (entry.email === email) {
          return { ...entry, role: picked };
        }
        return entry;
      })
    );
  }

  function remove(email: string) {
    setEntries((current) => current.filter((entry) => entry.email !== email));
  }

  function send() {
    setPhase('sending');
    schedule(() => setPhase('sent'), SEND_MS);
  }

  function restart() {
    setEntries((current) =>
      current.filter((entry) => verdictOf(entry.email) === 'broken')
    );
    setNotice('');
    setPhase('editing');
  }

  if (phase === 'sent') {
    return (
      <AccountPanel
        key='sent'
        className='max-w-xl'
        title={TITLE}
        line={SUBTITLE}
      >
        <div
          className={cn(
            'flex flex-col items-center gap-4 px-5 pt-6 pb-8 text-center',
            ENTER
          )}
        >
          <DrawnCheck tone='success' />
          <p role='status' className='text-pretty'>
            {countOf(ready, 'invitation is', 'invitations are')} on the way.
            Each link works for 7 days.
          </p>
          <Button variant='outline' onClick={restart}>
            Invite more people
          </Button>
        </div>
      </AccountPanel>
    );
  }

  return (
    <AccountPanel
      key='list'
      className='max-w-xl'
      title={TITLE}
      line={SUBTITLE}
      action={
        <Button variant='ghost' size='sm' onClick={() => setDraft(SAMPLE_LIST)}>
          <FilesIcon className='size-3.5' />
          Fill in a sample list
        </Button>
      }
    >
      <div className='flex flex-col gap-2 px-4 pb-4 sm:px-5'>
        <Textarea
          aria-label='Emails to invite'
          placeholder='Paste a list. Commas, semicolons, new lines and Name <email> all work'
          className='min-h-24'
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={addOnKey}
        />
        <div className='flex flex-wrap items-center gap-2'>
          <span className='text-muted-foreground flex items-center text-xs'>
            Invite as
            <RoleSelect
              value={role}
              label='Role of the people you add'
              onValueChange={setRole}
            />
          </span>
          <p
            aria-live='polite'
            className='text-muted-foreground min-w-0 flex-1 text-xs'
          >
            {notice}
          </p>
          <Button variant='secondary' onClick={add}>
            <MailPlusIcon />
            Add to list
          </Button>
        </div>
      </div>
      {entries.length > 0 && (
        <>
          <ul className='hairline-t border-border flex flex-col py-1.5'>
            {entries.map((entry) => (
              <EntryLine
                key={entry.email}
                entry={entry}
                onRole={(picked) => changeRole(entry.email, picked)}
                onRemove={() => remove(entry.email)}
              />
            ))}
          </ul>
          <div className={PANEL_FOOT}>
            <span>{leftOutLineOf(leftOut)}</span>
            <MorphButton
              state={morphOf(phase)}
              labels={sendLabelsOf(ready)}
              idleIcon={<SendIcon />}
              disabled={ready === 0}
              onClick={send}
            />
          </div>
        </>
      )}
    </AccountPanel>
  );
}

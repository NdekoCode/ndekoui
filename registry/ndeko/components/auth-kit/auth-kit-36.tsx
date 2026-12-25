'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import type { BrandSlug } from '@/registry/ndeko/lib/brand-logos';
import {
  LoaderCircleIcon,
  LockIcon,
  ShieldAlertIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { BrandTile } from '@/registry/ndeko/ui/brand-tile';
import { Button, type ButtonProps } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';

import { AccountPanel, ENTER, PANEL_FOOT } from './_parts/account-kit';

const CONNECT_MS = 1100;

const CARD =
  'hairline-ring ring-border flex sm:min-h-32 min-w-0 flex-col gap-3 rounded-lg p-3 transition-colors duration-200';

const PASSWORD_WARNING =
  'bg-warning/10 text-warning-foreground mx-4 mb-4 flex items-start gap-2 rounded-lg p-3 text-xs text-pretty sm:mx-5';

type LinkState = 'off' | 'connecting' | 'on';

type Provider = {
  brand: BrandSlug;
  name: string;
  handle: string;
  link: LinkState;
};

const FIRST_PROVIDERS: Provider[] = [
  {
    brand: 'google',
    name: 'Google',
    handle: 'ines@fernhollow.example',
    link: 'on',
  },
  { brand: 'github', name: 'GitHub', handle: 'ines-valcourt', link: 'on' },
  { brand: 'gitlab', name: 'GitLab', handle: 'ines.valcourt', link: 'off' },
  { brand: 'figma', name: 'Figma', handle: 'Ines Valcourt', link: 'off' },
];

type LinkLook = {
  surface: string;
  action: string;
  variant: ButtonProps['variant'];
};

const LINK_LOOK: Record<LinkState, LinkLook> = {
  off: {
    surface: 'bg-foreground/[0.025]',
    action: 'Connect',
    variant: 'outline',
  },
  connecting: {
    surface: 'bg-foreground/[0.025]',
    action: 'Connecting',
    variant: 'outline',
  },
  on: { surface: 'bg-card', action: 'Disconnect', variant: 'ghost' },
};

function lineOf({ link, handle }: Provider) {
  switch (link) {
    case 'off':
      return 'Not connected';
    case 'connecting':
      return 'Finish in the new window';
    case 'on':
      return handle;
  }
}

function waysLineOf(linkCount: number, hasPassword: boolean) {
  if (linkCount === 0) {
    return 'You can sign in with your password';
  }
  const accounts = countOf(linkCount, 'connected account');
  if (hasPassword) {
    return `You can sign in with your password and ${accounts}`;
  }
  return `You can sign in with ${accounts}, no password is set`;
}

type ProviderCardProps = {
  provider: Provider;
  isLastWay: boolean;
  onToggle: () => void;
};

function ProviderCard({ provider, isLastWay, onToggle }: ProviderCardProps) {
  const { brand, name, link } = provider;
  const { surface, action, variant } = LINK_LOOK[link];
  const isConnecting = link === 'connecting';

  return (
    <li className={cn(CARD, surface)}>
      <div className='flex items-start justify-between gap-2'>
        <BrandTile brand={brand} />
        {isLastWay && (
          <Badge variant='warning'>
            <LockIcon />
            Last way in
          </Badge>
        )}
      </div>
      <div className='mt-auto flex items-end justify-between gap-2'>
        <div className='flex min-w-0 flex-col gap-0.5'>
          <span className='font-medium'>{name}</span>
          <span
            aria-live='polite'
            className='text-muted-foreground truncate text-xs'
          >
            {lineOf(provider)}
          </span>
        </div>
        <Button
          variant={variant}
          size='sm'
          className='rounded-md'
          disabled={isConnecting || isLastWay}
          aria-label={`${action} ${name}`}
          onClick={onToggle}
        >
          {isConnecting && (
            <LoaderCircleIcon className='size-3.5 animate-spin' />
          )}
          {action}
        </Button>
      </div>
    </li>
  );
}

export default function AuthKit36() {
  const [providers, setProviders] = useState(FIRST_PROVIDERS);
  const [hasPassword, setHasPassword] = useState(false);
  const { schedule } = useTimeouts();
  const linkCount = providers.filter(({ link }) => link === 'on').length;
  const isExposed = linkCount === 1 && !hasPassword;

  function changeLink(brand: BrandSlug, link: LinkState) {
    setProviders((current) =>
      current.map((provider) => {
        if (provider.brand === brand) {
          return { ...provider, link };
        }
        return provider;
      })
    );
  }

  function toggle({ brand, link }: Provider) {
    if (link === 'on') {
      changeLink(brand, 'off');
      return;
    }
    changeLink(brand, 'connecting');
    schedule(() => changeLink(brand, 'on'), CONNECT_MS);
  }

  function setPassword() {
    setHasPassword(true);
    toast.success('Password set');
  }

  return (
    <AccountPanel
      className='max-w-2xl'
      title='Connected accounts'
      line='Sign in to Halden with an account you already have'
    >
      <ul className='grid gap-3 px-4 pb-4 sm:grid-cols-2 sm:px-5'>
        {providers.map((provider) => (
          <ProviderCard
            key={provider.brand}
            provider={provider}
            isLastWay={isExposed && provider.link === 'on'}
            onToggle={() => toggle(provider)}
          />
        ))}
      </ul>
      <Fold open={isExposed}>
        <p role='status' className={PASSWORD_WARNING}>
          <ShieldAlertIcon className='size-4 shrink-0' />
          Only one account is left. Set a password or connect another one before
          you remove it.
        </p>
      </Fold>
      <div className={PANEL_FOOT}>
        <span className='min-w-0 flex-1 text-pretty'>
          {waysLineOf(linkCount, hasPassword)}
        </span>
        {!hasPassword && (
          <Button
            variant='secondary'
            size='sm'
            className={cn('rounded-md', ENTER)}
            onClick={setPassword}
          >
            Set a password
          </Button>
        )}
      </div>
    </AccountPanel>
  );
}

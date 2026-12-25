'use client';

import { Switch } from '@/registry/ndeko/ui/switch';

import type { WalletProps } from './model';
import { PageCard } from './parts';
import { speedLineOf, SpeedPicker } from './send';

type SettingRowProps = {
  title: string;
  line: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
};

function SettingRow({ title, line, isOn, onChange }: SettingRowProps) {
  return (
    <div className='flex items-center justify-between gap-4'>
      <div className='flex min-w-0 flex-col'>
        <span className='text-[13px] font-medium'>{title}</span>
        <span className='text-muted-foreground text-xs text-pretty'>
          {line}
        </span>
      </div>
      <Switch checked={isOn} onCheckedChange={onChange} aria-label={title} />
    </div>
  );
}

export function SettingsPage({ wallet, act }: WalletProps) {
  return (
    <PageCard
      title='Settings'
      line='These apply to every token of this wallet.'
    >
      <SettingRow
        title='Hide amounts'
        line='Covers balances on every page until you show them again.'
        isOn={wallet.isHidden}
        onChange={(isHidden) => act((current) => ({ ...current, isHidden }))}
      />
      <SettingRow
        title='Review before sending'
        line='Shows the address and the fee once more.'
        isOn={wallet.asksFirst}
        onChange={(asksFirst) => act((current) => ({ ...current, asksFirst }))}
      />
      <div className='flex flex-col gap-2'>
        <div className='flex flex-col'>
          <span className='text-[13px] font-medium'>Usual speed</span>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {speedLineOf(wallet.speed)}
          </span>
        </div>
        <SpeedPicker label='Usual speed' wallet={wallet} act={act} />
      </div>
    </PageCard>
  );
}

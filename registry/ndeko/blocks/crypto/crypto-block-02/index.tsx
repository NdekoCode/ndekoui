import { cn } from '@/registry/ndeko/lib/utils';
import { AddressText } from '@/registry/ndeko/ui/address-text';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { depthWordsOf, POOLS, QUESTIONS } from './data';
import { SURFACE } from './panel';
import { SwapCard } from './swap-card';
import { usdOf, WALLET_ADDRESS, WALLET_NAME } from './wallet';

const PAGE = 'bg-background text-foreground min-h-dvh w-full';

const CONTENT =
  'mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-6 md:px-6 md:py-12';

const FIGURE = 'px-3 py-2.5 text-end tabular-nums';

function PoolTable() {
  return (
    <section className={cn(SURFACE, 'overflow-hidden')}>
      <h2 className='px-5 pt-4 pb-2 text-sm font-medium'>
        Pools this page uses
      </h2>
      <div className='overflow-x-auto px-2 pb-2'>
        <table className='w-full text-[13px]'>
          <thead>
            <tr className='text-muted-foreground text-xs'>
              <th scope='col' className='px-3 py-2 text-start font-normal'>
                Pair
              </th>
              <th scope='col' className='px-3 py-2 text-end font-normal'>
                Depth
              </th>
              <th
                scope='col'
                className='px-3 py-2 text-end font-normal max-sm:hidden'
              >
                Traded today
              </th>
            </tr>
          </thead>
          <tbody>
            {POOLS.map((pool) => (
              <tr key={pool.first} className='border-border border-t'>
                <td className='px-3 py-2.5'>
                  <span className='flex items-center gap-2 whitespace-nowrap'>
                    <TokenMark seed={pool.first} size='sm' />
                    {`${pool.first} and ${pool.second}`}
                  </span>
                </td>
                <td className={FIGURE}>
                  {usdOf(pool.depthUsd)}
                  <span className='text-muted-foreground block text-xs'>
                    {depthWordsOf(pool)}
                  </span>
                </td>
                <td className={cn(FIGURE, 'max-sm:hidden')}>
                  {usdOf(pool.tradedUsd)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function CryptoBlock02() {
  return (
    <div className={PAGE}>
      <main className={CONTENT}>
        <header className='flex flex-wrap items-center justify-between gap-3'>
          <div className='flex min-w-0 flex-col gap-1'>
            <h1 className='text-xl font-semibold text-balance'>Swap tokens</h1>
            <p className='text-muted-foreground text-[13px] text-pretty'>
              The route, the fee and the least you receive are shown before you
              confirm.
            </p>
          </div>
          <span className='bg-foreground/[0.04] flex items-center gap-2 rounded-md px-2.5 py-1.5'>
            <TokenMark seed={WALLET_NAME} size='xs' />
            <AddressText value={WALLET_ADDRESS} isCopyable={false} />
          </span>
        </header>
        <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]'>
          <SwapCard />
          <div className='flex min-w-0 flex-col gap-6'>
            <PoolTable />
            <dl className='flex flex-col gap-5 px-1'>
              {QUESTIONS.map((question) => (
                <div key={question.title} className='flex flex-col gap-1'>
                  <dt className='text-[13px] font-medium'>{question.title}</dt>
                  <dd className='text-muted-foreground max-w-prose text-[13px] text-pretty'>
                    {question.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </main>
    </div>
  );
}

import Link from 'next/link';

import { Tray, TrayCell } from '@/app/_site/tray';
import { NAVIGATION } from '@/app/docs/navigation';

/** The first group of the navigation holds the guides, the others the components. */
const [, ...FAMILIES] = NAVIGATION;

/** Every motion component by family, for a visitor who looks for one by what it moves. */
export function MotionIndex() {
  return (
    <Tray className='not-prose'>
      {FAMILIES.map((family) => (
        <TrayCell key={family.name} className='flex flex-col gap-3 p-5'>
          <p className='flex items-baseline justify-between gap-3 text-base font-medium'>
            {family.name}
            <span className='text-muted-foreground text-[13px] font-normal tabular-nums'>
              {family.children.length}
            </span>
          </p>
          <ul className='-mx-1 flex flex-wrap gap-1'>
            {family.children.map((page) => (
              <li key={page.href}>
                <Link
                  href={page.href}
                  className='text-muted-foreground hover:text-foreground bg-foreground/[0.04] hover:bg-foreground/[0.07] focus-visible:ring-ring/25 flex h-7 items-center rounded-full px-3 text-[13px] transition-colors outline-none focus-visible:ring-[3px]'
                >
                  {page.name}
                </Link>
              </li>
            ))}
          </ul>
        </TrayCell>
      ))}
    </Tray>
  );
}

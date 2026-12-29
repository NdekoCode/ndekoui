import { CopyButton } from '@/app/_site/copy-button';
import { TRAY, TRAY_CELL } from '@/app/_site/tray';
import { cn } from '@/registry/ndeko/lib/utils';

const EXAMPLE_PROMPTS = [
  'Use ndekoui to build the pricing page of a time tracking app, with a switch between monthly and yearly billing',
  'Find the ndekoui range calendar and put it in the booking step of our checkout',
  'Rebuild our team settings screen with ndekoui blocks and keep the current form logic',
  'Which ndekoui pieces animate a number that changes? Install the one that fits the cart quantity',
  'Read the ndekoui design guidelines, then review this card against them and fix what differs',
];

export function ExamplePrompts() {
  return (
    <ul className={cn(TRAY, 'flex flex-col gap-1.5')}>
      {EXAMPLE_PROMPTS.map((prompt) => (
        <li
          key={prompt}
          className={cn(TRAY_CELL, 'flex items-start gap-3 py-3 ps-5 pe-3')}
        >
          <p className='min-w-0 flex-1 py-1 text-sm text-pretty'>{prompt}</p>
          <CopyButton value={prompt} label='Copy this prompt' />
        </li>
      ))}
    </ul>
  );
}

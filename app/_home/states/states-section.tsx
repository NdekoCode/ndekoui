import { Reveal } from '../reveal';
import { SectionHeading } from '../section-heading';
import { StateShowcase } from './state-showcase';

export function StatesSection({ className }: { className: string }) {
  return (
    <section aria-labelledby='states-title' className={className}>
      <SectionHeading
        className='px-5'
        id='states-title'
        title='Watch each piece go from one state to the next'
        lead='Queued, running, waiting on you, done, failed.'
        description='Pick a state to hold it.'
      />
      <Reveal isLarge>
        <StateShowcase />
      </Reveal>
    </section>
  );
}

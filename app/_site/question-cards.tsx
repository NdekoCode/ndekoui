import { Accordion } from '@base-ui/react/accordion';

import { TRAY_CELL } from './tray';

export type Question = {
  id: string;
  question: string;
  answer: string;
};

function PlusMinus() {
  return (
    <span
      aria-hidden='true'
      className='bg-foreground/[0.05] group-data-[panel-open]:bg-primary group-data-[panel-open]:text-primary-foreground relative flex size-6 shrink-0 items-center justify-center rounded-md transition-colors duration-200'
    >
      <span className='absolute h-px w-2.5 bg-current' />
      <span className='absolute h-2.5 w-px bg-current transition-transform duration-200 ease-out group-data-[panel-open]:scale-y-0' />
    </span>
  );
}

function QuestionCard({ item }: { item: Question }) {
  return (
    <Accordion.Item value={item.id} className={TRAY_CELL}>
      <Accordion.Header>
        <Accordion.Trigger className='group focus-visible:ring-ring/25 data-[panel-open]:text-primary-ink flex w-full items-center justify-between gap-4 rounded-[inherit] px-5 py-4 text-left text-base font-medium outline-none focus-visible:ring-[3px]'>
          {item.question}
          <PlusMinus />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Panel className='h-[var(--accordion-panel-height)] overflow-hidden transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0 motion-reduce:transition-none'>
        <p className='text-muted-foreground px-5 pb-5 text-sm leading-relaxed text-pretty'>
          {item.answer}
        </p>
      </Accordion.Panel>
    </Accordion.Item>
  );
}

/** Questions as cells of a tray, each opening on its answer. */
export function QuestionCards({ questions }: { questions: Question[] }) {
  return (
    <Accordion.Root className='flex flex-col gap-1.5'>
      {questions.map((item) => (
        <QuestionCard key={item.id} item={item} />
      ))}
    </Accordion.Root>
  );
}

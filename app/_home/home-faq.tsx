import type { ComponentType } from 'react';

import { QuestionCards, type Question } from '@/app/_site/question-cards';
import { TRAY } from '@/app/_site/tray';
import {
  CodeIcon,
  GitPullRequestIcon,
  InfoIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

type QuestionGroup = {
  name: string;
  icon: ComponentType<{ className?: string }>;
  questions: Question[];
};

const GROUPS: QuestionGroup[] = [
  {
    name: 'General',
    icon: InfoIcon,
    questions: [
      {
        id: 'free',
        question: 'Is ndekoui free?',
        answer:
          'Yes. Every primitive, component, block and template is MIT licensed, for personal and commercial projects.',
      },
      {
        id: 'origin',
        question: 'Where do the components come from?',
        answer:
          'They are built here, on our own primitives, data and design language. Some pieces started from open-source code such as Motion Primitives and prompt-kit, whose licences are kept in the repository.',
      },
    ],
  },
  {
    name: 'Using it',
    icon: CodeIcon,
    questions: [
      {
        id: 'install',
        question: 'How do I install a component?',
        answer:
          'Set up shadcn in your project, then run the command shown in the code panel of the component. The theme and the pieces it uses come with it.',
      },
      {
        id: 'stack',
        question: 'Which libraries does it build on?',
        answer:
          'Base UI for behaviour and accessibility, motion for animation, Tailwind CSS 4 for styling and Hugeicons for icons.',
      },
      {
        id: 'colours',
        question: 'Can I change the colours?',
        answer:
          'Yes. Every colour is a token of the theme. Change the primary colour and its ink pair, and the whole library follows in light and dark.',
      },
      {
        id: 'motion',
        question: 'What happens when someone turns motion off?',
        answer:
          'The theme keeps fades and colour changes and drops movement when the system asks for reduced motion. Components driven by JavaScript fall back to a fade or an instant change.',
      },
    ],
  },
  {
    name: 'Contributing',
    icon: GitPullRequestIcon,
    questions: [
      {
        id: 'contribute',
        question: 'How do I suggest or contribute a component?',
        answer:
          'Open an issue or a pull request on GitHub. The contributing guide lists the rules every component follows.',
      },
    ],
  },
];

/** The questions as plain text, for the structured data of the page. */
export const FAQ_QUESTIONS = GROUPS.flatMap((group) => group.questions);

export function HomeFaq() {
  return (
    <section
      aria-labelledby='faq-title'
      className='grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-6'
    >
      <SectionHeading
        id='faq-title'
        title='What people ask first'
        lead='The short answers.'
        description='The repository has the long ones.'
        className='content-start px-5 lg:pt-5'
      />
      <Reveal isLarge className={cn(TRAY, 'flex flex-col gap-1.5')}>
        {GROUPS.map((group) => (
          <div key={group.name} className='flex flex-col gap-1.5'>
            <p className='text-muted-foreground flex items-center gap-2 px-5 pt-2.5 pb-1 text-[13px] font-medium'>
              <group.icon className='size-4' />
              {group.name}
            </p>
            <QuestionCards questions={group.questions} />
          </div>
        ))}
      </Reveal>
    </section>
  );
}

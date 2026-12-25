'use client';

import { useState } from 'react';

import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Rating } from '@/registry/ndeko/ui/rating';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-lg flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const LEVELS = [
  'Not started',
  'Learning',
  'With help',
  'On my own',
  'Can teach it',
  'Sets the standard',
];

const GAP_LIMIT = 1;

type Skill = {
  name: string;
  own: number;
  lead: number;
};

const SKILLS: Skill[] = [
  { name: 'Reading a floor plan', own: 4, lead: 4 },
  { name: 'Estimating the timber', own: 3.5, lead: 2 },
  { name: 'Working at height', own: 2, lead: 3.5 },
  { name: 'Finishing by hand', own: 4.5, lead: 4 },
  { name: 'Talking with clients', own: 0, lead: 3 },
];

type View = 'own' | 'lead' | 'gap';

const VIEWS: Segment<View>[] = [
  { value: 'own', label: 'My view' },
  { value: 'lead', label: "Lead's view" },
  { value: 'gap', label: 'Side by side' },
];

function levelOf(score: number) {
  return LEVELS[Math.floor(score)];
}

function isApart(skill: Skill) {
  const gap = Math.abs(skill.own - skill.lead);
  return gap > GAP_LIMIT;
}

function gapToneOf(skill: Skill) {
  if (isApart(skill)) {
    return 'warning';
  }
  return 'success';
}

function gapLabelOf(skill: Skill) {
  if (!isApart(skill)) {
    return 'You agree';
  }
  if (skill.own > skill.lead) {
    return 'Rated higher by you';
  }
  return 'Rated higher by lead';
}

function talkTextOf(count: number) {
  if (count === 0) {
    return 'Nothing to settle at the review.';
  }
  if (count === 1) {
    return '1 skill to talk about at the review.';
  }
  return `${count} skills to talk about at the review.`;
}

type SkillScoreProps = {
  skill: Skill;
  view: View;
  onOwnChange: (own: number) => void;
};

function SkillScore({ skill, view, onOwnChange }: SkillScoreProps) {
  if (view === 'gap') {
    return (
      <>
        <Badge variant={gapToneOf(skill)}>{gapLabelOf(skill)}</Badge>
        <div className='flex flex-col'>
          <Rating label='Your view' value={skill.own} size='sm' readOnly />
          <Rating
            label={"The lead's view"}
            value={skill.lead}
            size='sm'
            readOnly
          />
        </div>
      </>
    );
  }
  if (view === 'lead') {
    return (
      <>
        <span className='text-muted-foreground text-xs'>
          {levelOf(skill.lead)}
        </span>
        <Rating label={skill.name} value={skill.lead} readOnly />
      </>
    );
  }
  return (
    <>
      <span className='text-muted-foreground text-xs'>
        {levelOf(skill.own)}
      </span>
      <Rating
        label={skill.name}
        step='half'
        value={skill.own}
        onValueChange={onOwnChange}
      />
    </>
  );
}

export default function Rating04() {
  const [skills, setSkills] = useState(SKILLS);
  const [view, setView] = useState<View>('own');
  const isChanged = skills.some(
    (skill, index) => skill.own !== SKILLS[index].own
  );
  const apartCount = skills.filter(isApart).length;

  function changeOwn(index: number, own: number) {
    const changed = { ...skills[index], own };
    setSkills(skills.with(index, changed));
  }

  return (
    <section aria-label='Skill review' className={CARD}>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h3 className='text-sm font-medium'>Carpentry skills, spring review</h3>
        <Segments
          label='Whose view'
          value={view}
          segments={VIEWS}
          onValueChange={setView}
        />
      </div>
      <ul className='flex flex-col gap-1 max-sm:gap-3'>
        {skills.map((skill, index) => (
          <li
            key={skill.name}
            className='flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1'
          >
            <span className='min-w-40 flex-1 text-[13px]'>{skill.name}</span>
            <SkillScore
              skill={skill}
              view={view}
              onOwnChange={(own) => changeOwn(index, own)}
            />
          </li>
        ))}
      </ul>
      <div className='flex min-h-9 items-center justify-between gap-3'>
        <p aria-live='polite' className='text-muted-foreground text-xs'>
          {talkTextOf(apartCount)}
        </p>
        {isChanged && (
          <Button variant='ghost' onClick={() => setSkills(SKILLS)}>
            Undo my changes
          </Button>
        )}
      </div>
    </section>
  );
}

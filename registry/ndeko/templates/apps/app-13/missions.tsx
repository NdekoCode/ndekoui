'use client';

import { PlusIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import { ChoiceMenu } from './choice-menu';
import { DOCK, PLACES } from './data';
import {
  isReady,
  missionLineOf,
  routeLabelOf,
  sortedMissionsOf,
  withNearestSent,
  withNewPlan,
  withoutPlan,
  withPlanChange,
  withPlanSaved,
  type FleetProps,
  type Mission,
  type Plan,
} from './model';

const ROW =
  'bg-foreground/[0.03] flex items-center gap-3 rounded-lg p-3 transition-colors duration-200 motion-reduce:transition-none';

const STOPS = PLACES.filter((place) => place !== DOCK);

const PLACE_CHOICES = STOPS.map((place) => place.name);

function rowLookOf(isDone: boolean) {
  if (isDone) {
    return 'text-muted-foreground';
  }
  return 'text-foreground';
}

function placeIndexOf(name: string) {
  return PLACES.findIndex((place) => place.name === name);
}

type PlanFormProps = Pick<FleetProps, 'setFleet'> & {
  plan: Plan;
};

function PlanForm({ plan, setFleet }: PlanFormProps) {
  const hasError = plan.error !== null;

  function change(next: Partial<Plan>) {
    setFleet((current) => withPlanChange(current, next));
  }

  function save(event: React.FormEvent) {
    event.preventDefault();
    setFleet(withPlanSaved);
  }

  return (
    <form
      noValidate
      onSubmit={save}
      aria-label='New mission'
      className='bg-foreground/[0.03] flex flex-col gap-2 rounded-lg p-3'
    >
      <Field invalid={hasError} className='contents'>
        <Input
          aria-label='Cargo'
          placeholder='What has to be carried'
          value={plan.cargo}
          onValueChange={(cargo) => change({ cargo })}
        />
        <div className='grid grid-cols-2 gap-2'>
          <ChoiceMenu
            label='From'
            value={PLACES[plan.from].name}
            choices={PLACE_CHOICES}
            onChange={(name) => change({ from: placeIndexOf(name) })}
            className='w-full'
          />
          <ChoiceMenu
            label='To'
            value={PLACES[plan.to].name}
            choices={PLACE_CHOICES}
            onChange={(name) => change({ to: placeIndexOf(name) })}
            className='w-full'
          />
        </div>
        <ErrorPresence error={plan.error} />
      </Field>
      <div className='flex justify-end gap-2'>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          onClick={() => setFleet(withoutPlan)}
        >
          Cancel
        </Button>
        <Button type='submit' size='sm'>
          Add mission
        </Button>
      </div>
    </form>
  );
}

type MissionItemProps = {
  mission: Mission;
  line: string;
  canSend: boolean;
  onSend: () => void;
};

function MissionItem({ mission, line, canSend, onSend }: MissionItemProps) {
  const isWaiting = mission.state === 'waiting';
  const isDone = mission.state === 'done';

  return (
    <li className={cn(ROW, rowLookOf(isDone))}>
      <div className='flex min-w-0 flex-1 flex-col leading-snug'>
        <span className='truncate text-[13px] font-medium'>
          {mission.cargo}
        </span>
        <span className='text-muted-foreground truncate text-xs'>
          {routeLabelOf(mission)}
        </span>
        <span className='text-muted-foreground truncate text-xs'>{line}</span>
      </div>
      {isWaiting && (
        <Button
          variant='outline'
          size='sm'
          disabled={!canSend}
          aria-label={`Send the nearest vehicle for ${mission.cargo}`}
          onClick={onSend}
        >
          Send nearest
        </Button>
      )}
    </li>
  );
}

export function Missions({ fleet, setFleet }: FleetProps) {
  const { plan } = fleet;
  const canSend = fleet.vehicles.some(isReady);

  function sendNearest(mission: number) {
    setFleet((current) => withNearestSent(current, mission));
  }

  return (
    <div className='flex flex-col gap-2'>
      {plan && <PlanForm plan={plan} setFleet={setFleet} />}
      {!plan && (
        <Button
          variant='outline'
          size='sm'
          data-plan-open='true'
          onClick={() => setFleet(withNewPlan)}
        >
          <PlusIcon />
          New mission
        </Button>
      )}
      {!canSend && (
        <p className='text-muted-foreground px-1 text-xs'>
          No vehicle is ready. Wait for one to finish or charge.
        </p>
      )}
      <ul className='flex flex-col gap-1.5'>
        {sortedMissionsOf(fleet).map((mission) => (
          <MissionItem
            key={mission.id}
            mission={mission}
            line={missionLineOf(fleet, mission)}
            canSend={canSend}
            onSend={() => sendNearest(mission.id)}
          />
        ))}
      </ul>
    </div>
  );
}

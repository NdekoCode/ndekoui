'use client';

import {
  ArrowLeftRightIcon,
  CheckIcon,
  Trash2Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/registry/ndeko/ui/alert-dialog';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';
import { Input } from '@/registry/ndeko/ui/input';

import {
  ask,
  canDelete,
  CARD,
  deleteLater,
  HEIRS,
  stopAsking,
  transfer,
  type OrganizationProps,
} from './model';

const ROW =
  'flex flex-col items-start gap-3 @lg:flex-row @lg:items-center @lg:justify-between';

const HEIR =
  'focus-visible:ring-ring/25 flex cursor-pointer items-center gap-3 rounded-lg p-2.5 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px]';

function heirLookOf(isChosen: boolean) {
  if (isChosen) {
    return 'bg-primary/10';
  }
  return 'bg-foreground/[0.03] hover:bg-foreground/[0.06]';
}

type HeirChoiceProps = {
  name: string;
  hint: string;
  isChosen: boolean;
  onChoose: () => void;
};

function HeirChoice({ name, hint, isChosen, onChoose }: HeirChoiceProps) {
  return (
    <button
      type='button'
      aria-pressed={isChosen}
      onClick={onChoose}
      className={cn(HEIR, heirLookOf(isChosen))}
    >
      <Avatar seed={name} className='size-8' />
      <span className='min-w-0 flex-1'>
        <span className='block truncate text-[13px] font-medium'>{name}</span>
        <span className='text-muted-foreground block text-xs'>{hint}</span>
      </span>
      {isChosen && <CheckIcon className='text-primary-ink size-4' />}
    </button>
  );
}

function TransferDialog({ organization, setOrganization }: OrganizationProps) {
  const { asking, heir } = organization;

  function close() {
    setOrganization(stopAsking);
  }

  return (
    <Dialog open={asking === 'transfer'} onOpenChange={close}>
      <DialogContent className='max-w-sm'>
        <DialogHeader>
          <DialogTitle>Choose the next owner</DialogTitle>
          <DialogDescription>
            You stay in the organization as an admin.
          </DialogDescription>
        </DialogHeader>
        <div role='group' aria-label='Admins' className='flex flex-col gap-1.5'>
          {HEIRS.map(({ name, hint }) => (
            <HeirChoice
              key={name}
              name={name}
              hint={hint}
              isChosen={heir === name}
              onChoose={() =>
                setOrganization((now) => ({ ...now, heir: name }))
              }
            />
          ))}
        </div>
        <DialogFooter>
          <Button variant='ghost' onClick={close}>
            Cancel
          </Button>
          <Button
            disabled={heir === null}
            onClick={() => setOrganization(transfer)}
          >
            Transfer ownership
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({ organization, setOrganization }: OrganizationProps) {
  const { asking, typed, saved } = organization;

  return (
    <AlertDialog
      open={asking === 'delete'}
      onOpenChange={() => setOrganization(stopAsking)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{`Delete ${saved.name}`}</AlertDialogTitle>
          <AlertDialogDescription>
            {`Everyone loses access in 14 days. Until then you can change your mind. Type ${saved.name} to go on.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Input
          aria-label='Type the name of the organization'
          placeholder={saved.name}
          autoComplete='off'
          value={typed}
          onValueChange={(text) =>
            setOrganization((now) => ({ ...now, typed: text }))
          }
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            disabled={!canDelete(organization)}
            onClick={() => setOrganization(deleteLater)}
          >
            <Trash2Icon />
            Delete organization
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function DangerZone({
  organization,
  setOrganization,
}: OrganizationProps) {
  const { isDeleting } = organization;

  return (
    <section className={cn(CARD, 'flex flex-col gap-6 p-5')}>
      <h2 className='text-sm font-medium'>Hard to undo</h2>
      <div className={ROW}>
        <div className='min-w-0'>
          <p className='text-[13px] font-medium'>
            Give the organization to someone else
          </p>
          <p className='text-muted-foreground text-xs'>
            Only an admin can become the owner.
          </p>
        </div>
        <Button
          variant='outline'
          disabled={isDeleting}
          onClick={() => setOrganization((now) => ask(now, 'transfer'))}
          className='shrink-0'
        >
          <ArrowLeftRightIcon />
          Transfer ownership
        </Button>
      </div>
      <div className={ROW}>
        <div className='min-w-0'>
          <p className='text-[13px] font-medium'>Delete the organization</p>
          <p className='text-muted-foreground text-xs'>
            Projects, files and members go away after 14 days.
          </p>
        </div>
        <Button
          variant='outline'
          disabled={isDeleting}
          onClick={() => setOrganization((now) => ask(now, 'delete'))}
          className='text-destructive-ink shrink-0'
        >
          <Trash2Icon />
          Delete organization
        </Button>
      </div>
      <TransferDialog
        organization={organization}
        setOrganization={setOrganization}
      />
      <DeleteDialog
        organization={organization}
        setOrganization={setOrganization}
      />
    </section>
  );
}

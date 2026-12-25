'use client';

import { toast } from 'sonner';

import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import {
  CARD,
  changeAddress,
  changeName,
  discard,
  HOME_NAME,
  isChanged,
  save,
  type OrganizationProps,
} from './model';

export function IdentityForm({
  organization,
  setOrganization,
}: OrganizationProps) {
  const { draft, nameError, addressError, owner } = organization;
  const hasChanges = isChanged(organization);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const next = save(organization);
    setOrganization(next);
    if (!isChanged(next)) {
      toast.success('Organization saved');
    }
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      className={cn(CARD, 'flex flex-col gap-5 p-5')}
    >
      <div className='flex items-center gap-3'>
        <CompanyMark seed={HOME_NAME} size='lg' />
        <div className='min-w-0'>
          <h2 className='text-sm font-medium'>Identity</h2>
          <p className='text-muted-foreground truncate text-xs'>
            {`Owned by ${owner}`}
          </p>
        </div>
      </div>
      <div className='grid gap-4 @lg:grid-cols-2'>
        <Field invalid={nameError !== null} className='gap-0'>
          <FieldLabel className='mb-1.5'>Name</FieldLabel>
          <Input
            value={draft.name}
            autoComplete='organization'
            onValueChange={(name) =>
              setOrganization((now) => changeName(now, name))
            }
          />
          <ErrorPresence error={nameError} />
        </Field>
        <Field invalid={addressError !== null} className='gap-0'>
          <FieldLabel className='mb-1.5'>Address</FieldLabel>
          <Input
            value={draft.address}
            autoComplete='off'
            spellCheck={false}
            onValueChange={(text) =>
              setOrganization((now) => changeAddress(now, text))
            }
          />
          <ErrorPresence error={addressError} />
          <p className='text-muted-foreground mt-1.5 truncate text-xs'>
            {`loom.example/${draft.address}`}
          </p>
        </Field>
      </div>
      <div className='flex justify-end gap-2'>
        <Button
          type='button'
          variant='ghost'
          disabled={!hasChanges}
          onClick={() => setOrganization(discard)}
        >
          Discard
        </Button>
        <Button type='submit' disabled={!hasChanges}>
          Save changes
        </Button>
      </div>
    </form>
  );
}

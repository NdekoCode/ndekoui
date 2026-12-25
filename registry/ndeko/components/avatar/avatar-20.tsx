import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';

const MEMBERS = [
  { name: 'Jordan Hayes' },
  { name: 'Anna Novak' },
  { name: 'Lina Haddad' },
  { name: 'Ama Mensah' },
  { name: 'Tomás Rivera' },
  { name: 'Mei Lin' },
  { name: 'Kofi Boateng' },
];

/** The stack draws four faces; the button counts the others. */
const VISIBLE = 4;

export default function Avatar20() {
  const hidden = MEMBERS.length - VISIBLE;
  return (
    <div className='flex -space-x-3 [&>*:nth-child(n+5):not(:last-child)]:hidden'>
      {MEMBERS.map((member) => (
        <Avatar
          key={member.name}
          className='ring-card size-10 ring-2'
          seed={member.name}
          role='img'
          aria-label={member.name}
        />
      ))}
      {hidden > 0 && (
        <Button
          variant='secondary'
          size='icon-lg'
          className='bg-muted text-muted-foreground hover:bg-muted hover:text-foreground ring-card size-10 text-xs ring-2'
          aria-label={`Show ${hidden} more members`}
        >
          +{hidden}
        </Button>
      )}
    </div>
  );
}

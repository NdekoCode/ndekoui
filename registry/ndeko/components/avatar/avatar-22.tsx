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

export default function Avatar22() {
  const hidden = MEMBERS.length - VISIBLE;
  return (
    <div className='bg-card hairline-ring ring-border flex items-center rounded-full p-1 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
      <div className='flex -space-x-3 [&>*:nth-child(n+5)]:hidden'>
        {MEMBERS.map((member) => (
          <Avatar
            key={member.name}
            className='ring-card size-10 ring-2'
            seed={member.name}
            role='img'
            aria-label={member.name}
          />
        ))}
      </div>
      {hidden > 0 && (
        <Button
          variant='ghost'
          className='text-muted-foreground hover:text-foreground rounded-full px-3 text-xs hover:bg-transparent'
          aria-label={`Show ${hidden} more members`}
        >
          +{hidden}
        </Button>
      )}
    </div>
  );
}

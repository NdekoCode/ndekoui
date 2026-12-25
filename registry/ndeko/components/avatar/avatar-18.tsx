import { Avatar } from '@/registry/ndeko/ui/avatar';

const MEMBERS = [
  { name: 'Jordan Hayes' },
  { name: 'Anna Novak' },
  { name: 'Lina Haddad' },
  { name: 'Ama Mensah' },
];

/** The stack draws four faces; past them, one chip counts the others. */
const VISIBLE = 4;

export default function Avatar18() {
  const hidden = MEMBERS.length - VISIBLE;
  return (
    <div className='flex -space-x-[1.2rem] [&>*:nth-child(n+5):not(:last-child)]:hidden'>
      {MEMBERS.map((member) => (
        <Avatar
          key={member.name}
          className='ring-card size-16 ring-2'
          seed={member.name}
          role='img'
          aria-label={member.name}
        />
      ))}
      {hidden > 0 && (
        <Avatar
          className='ring-card h-16 w-auto min-w-16 px-1 text-base ring-2'
          role='img'
          aria-label={`${hidden} more members`}
        >
          +{hidden}
        </Avatar>
      )}
    </div>
  );
}

import { Avatar } from '@/registry/ndeko/ui/avatar';

const MEMBERS = [
  { name: 'Jordan Hayes' },
  { name: 'Anna Novak' },
  { name: 'Lina Haddad' },
  { name: 'Ama Mensah' },
];

/** The stack draws four faces; past them, one chip counts the others. */
const VISIBLE = 4;

export default function Avatar12() {
  const hidden = MEMBERS.length - VISIBLE;
  return (
    <div className='flex -space-x-[0.45rem] [&>*:nth-child(n+5):not(:last-child)]:hidden'>
      {MEMBERS.map((member) => (
        <Avatar
          key={member.name}
          className='ring-card size-6 ring-1'
          seed={member.name}
          role='img'
          aria-label={member.name}
        />
      ))}
      {hidden > 0 && (
        <Avatar
          className='ring-card h-6 w-auto min-w-6 px-1 text-[10px] ring-1'
          role='img'
          aria-label={`${hidden} more members`}
        >
          +{hidden}
        </Avatar>
      )}
    </div>
  );
}

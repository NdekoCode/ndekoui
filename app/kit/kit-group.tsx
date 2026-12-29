import { GroupHeading } from '@/app/_site/page-heading';
import { Tray } from '@/app/_site/tray';
import { withoutHoles } from '@/app/components/_catalog/preview-widths';
import type { RegistryItemDefinition } from '@/registry/items';

import { kitGroupIdOf } from './kit-group-id';
import { KitItem } from './kit-item';
import type { KitGroup } from './kit-types';

type KitGroupSectionProps = {
  group: KitGroup;
  itemsByName: Map<string, RegistryItemDefinition>;
};

export function KitGroupSection({ group, itemsByName }: KitGroupSectionProps) {
  const headingId = `kit-${group.id}`;
  const units = withoutHoles(group.units);

  return (
    <section
      id={kitGroupIdOf(group.id)}
      aria-labelledby={headingId}
      className='flex scroll-mt-36 flex-col gap-6'
    >
      <GroupHeading
        id={headingId}
        title={group.title}
        description={group.description}
      />
      <Tray className='sm:grid-cols-6'>
        {units.map((unit) => {
          const item = itemsByName.get(unit.name);
          if (!item) {
            return null;
          }
          return (
            <KitItem
              key={unit.name}
              item={item}
              width={unit.width}
              Demo={unit.Demo}
            />
          );
        })}
      </Tray>
    </section>
  );
}

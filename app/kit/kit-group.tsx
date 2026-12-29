import { GroupHeading } from '@/app/_site/page-heading';
import { Tray } from '@/app/_site/tray';
import type { RegistryItemDefinition } from '@/registry/items';

import { kitGroupIdOf } from './kit-group-id';
import { KitItem } from './kit-item';
import type { KitGroup, KitUnit } from './kit-types';

type KitGroupSectionProps = {
  group: KitGroup;
  itemsByName: Map<string, RegistryItemDefinition>;
};

function isCompact(unit: KitUnit | undefined) {
  return unit?.width === 'compact';
}

/** Small previews sit two to a row. One left alone takes the whole row, so no row ends on a hole. */
function withoutHoles(units: KitUnit[]) {
  const placed: KitUnit[] = [];
  let isRowOpen = false;
  units.forEach((unit, index) => {
    const startsRow = isCompact(unit) && !isRowOpen;
    const hasPartner = isCompact(units[index + 1]);
    if (startsRow && !hasPartner) {
      placed.push({ ...unit, width: 'wide' });
      return;
    }
    placed.push(unit);
    isRowOpen = startsRow;
  });
  return placed;
}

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

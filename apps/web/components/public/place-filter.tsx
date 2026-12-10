// @feature City Note Places (city-note-places)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Configuration (city-configuration)
// One collapsible list of checkboxes per place level, each place listed under its parent.
// Selections across the lists add up, one URL parameter per level.
import { Collapsible } from 'radix-ui';
import { PARAM, PLACE_LEVELS, type Filters } from '@city-notes/core/browse/filters';
import type { PlaceOption, PlaceOptions } from '@city-notes/core/browse/queries';
import { messages, pick, type Locale } from '@/lib/i18n';
import { Checkbox } from '@/components/ui/checkbox';
import ui from '@/components/ui/ui.module.css';
import s from './browse.module.css';

/** Options in order, gathered under their parents; those without one come first, ungrouped. */
function byParent(options: PlaceOption[]) {
  const groups = new Map<string, { parent: PlaceOption['parent']; options: PlaceOption[] }>();
  for (const o of options) {
    const key = o.parent?.slug ?? '';
    const group = groups.get(key) ?? { parent: o.parent, options: [] };
    group.options.push(o);
    groups.set(key, group);
  }
  return [...groups.values()];
}

export function PlaceFilter({
  locale,
  filters,
  places,
}: {
  locale: Locale;
  filters: Filters;
  places: PlaceOptions;
}) {
  const t = messages(locale);
  const name = (p: { names: Record<string, string> }) => pick(locale, p.names);
  const levels = PLACE_LEVELS.filter((level) => places[level].length);
  // A city without boundaries, or with no City Note published yet, has nothing to offer.
  if (!levels.length) return null;
  return (
    <fieldset className={s.group}>
      <legend>{t.filters.place}</legend>
      {levels.map((level) => (
        // Open where something is chosen already. The content stays mounted while closed, so the
        // form still submits its checkboxes.
        <Collapsible.Root
          key={level}
          className={s.subgroup}
          defaultOpen={filters[level].length > 0}
        >
          <Collapsible.Trigger className={`${ui.button} ${s.disclosure}`}>
            {t.places[level]}
          </Collapsible.Trigger>
          <Collapsible.Content forceMount className={s.placeList}>
            {byParent(places[level]).map((g) => (
              <div
                key={g.parent?.slug ?? ''}
                className={s.subgroup}
                role={g.parent ? 'group' : undefined}
                aria-label={g.parent ? name(g.parent) : undefined}
              >
                {g.parent && <span className={s.subhead}>{name(g.parent)}</span>}
                <div className={s.chips}>
                  {g.options.map((o) => (
                    <Checkbox
                      key={o.slug}
                      name={PARAM[level]}
                      value={o.slug}
                      defaultChecked={(filters[level] as string[]).includes(o.slug)}
                    >
                      {name(o)} ({o.count})
                    </Checkbox>
                  ))}
                </div>
              </div>
            ))}
          </Collapsible.Content>
        </Collapsible.Root>
      ))}
    </fieldset>
  );
}

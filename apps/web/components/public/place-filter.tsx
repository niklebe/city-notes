// @feature City Note Places (city-note-places)
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Configuration (city-configuration)
// One native multi-select per place level, each option listed under its parent place. Selections
// across the lists add up; a plain form GET submits them as they are.
import { PARAM, PLACE_LEVELS, type Filters } from '@city-notes/core/browse/filters';
import type { PlaceOption, PlaceOptions } from '@city-notes/core/browse/queries';
import { messages, pick, type Locale } from '@/lib/i18n';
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
  const option = (o: PlaceOption) => (
    <option key={o.slug} value={o.slug}>
      {name(o)} ({o.count})
    </option>
  );
  const levels = PLACE_LEVELS.filter((level) => places[level].length);
  // A city without boundaries, or with no City Note published yet, has nothing to offer.
  if (!levels.length) return null;
  return (
    <fieldset className={s.group}>
      <legend>{t.filters.place}</legend>
      {levels.map((level) => (
        <label key={level} className={s.subgroup}>
          <span className={s.subhead}>{t.places[level]}</span>
          <select
            name={PARAM[level]}
            multiple
            className={s.select}
            defaultValue={filters[level]}
            size={Math.min(6, Math.max(3, places[level].length))}
          >
            {byParent(places[level]).map((g) =>
              g.parent ? (
                <optgroup key={g.parent.slug} label={name(g.parent)}>
                  {g.options.map(option)}
                </optgroup>
              ) : (
                g.options.map(option)
              ),
            )}
          </select>
        </label>
      ))}
    </fieldset>
  );
}

'use client';
// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// The filter sheet (Radix Dialog, ADR 0010). It is a plain GET form, so it also works without
// JavaScript (the URL parser accepts repeated params); with JavaScript the result is pushed as
// the canonical URL. Filters apply to both the wall and the map.
import { SlidersHorizontal, X } from 'lucide-react';
import { Dialog, Label } from 'radix-ui';
import { usePathname, useRouter } from 'next/navigation';
import {
  activeFilterCount,
  parseFilters,
  toQueryString,
  type Filters,
  type WallOrder,
} from '@city-notes/core/browse/filters';
import type { PlaceOptions } from '@city-notes/core/browse/queries';
import {
  ATTRIBUTE_LABELS,
  ATTRIBUTES,
  CATEGORIES,
  CATEGORY_LABELS,
  ORIGIN_LABELS,
  ORIGINS,
  RIDICULOUSNESS,
  SEVERITIES,
} from '@city-notes/core/taxonomy';
import { messages, type Locale } from '@/lib/i18n';
import { Checkbox } from '@/components/ui/checkbox';
import { IconButton } from '@/components/ui/icon-button';
import ui from '@/components/ui/ui.module.css';
import { noteIdIn } from './detail-context';
import { PlaceFilter } from './place-filter';
import s from './browse.module.css';

type Props = {
  locale: Locale;
  filters: Filters;
  order: WallOrder;
  places: PlaceOptions;
  /** A phone's view, kept across a filter change. */
  view?: 'wall' | 'map';
};

function Check({
  name,
  value,
  checked,
  label,
}: {
  name: string;
  value: string;
  checked: boolean;
  label: string;
}) {
  return (
    <Checkbox name={name} value={value} defaultChecked={checked}>
      {label}
    </Checkbox>
  );
}

export function FilterDialog({ locale, filters, order, places, view }: Props) {
  const t = messages(locale);
  const router = useRouter();
  const count = activeFilterCount(filters);
  const action = `/${locale}`;
  // Open City Note details are replaced, not stacked on, by the filtered wall.
  const detailsOpen = Boolean(noteIdIn(usePathname()));
  const show = (url: string) =>
    detailsOpen ? router.replace(url, { scroll: false }) : router.push(url, { scroll: false });

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <IconButton label={t.filters.open} icon={SlidersHorizontal} badge={count} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={s.overlay} />
        <Dialog.Content className={s.sheet} aria-describedby={undefined}>
          <form
            className={s.filterForm}
            method="get"
            action={action}
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const sp = new URLSearchParams();
              for (const [k, v] of data) if (typeof v === 'string' && v) sp.append(k, v);
              const next = parseFilters(sp);
              show(`${action}${toQueryString(next, order, view)}`);
              // Close by clicking the (hidden) close button: keeps Radix in charge of focus.
              e.currentTarget.querySelector<HTMLButtonElement>('[data-close]')?.click();
            }}
          >
            <div className={s.sheetHead}>
              <Dialog.Title>{t.filters.title}</Dialog.Title>
              <Dialog.Close asChild>
                <IconButton label={t.filters.close} icon={X} data-close />
              </Dialog.Close>
            </div>

            {/* Keep what the sheet does not edit. */}
            {filters.q && <input type="hidden" name="q" value={filters.q} />}
            {order !== 'ridiculousness' && order !== 'relevance' && (
              <input type="hidden" name="sort" value={order} />
            )}

            <fieldset className={s.group}>
              <legend>{t.filters.origin}</legend>
              <div className={s.chips}>
                {ORIGINS.map((o) => (
                  <Check
                    key={o}
                    name="origin"
                    value={o}
                    checked={filters.origin.includes(o)}
                    label={ORIGIN_LABELS[o][locale]}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset className={s.group}>
              <legend>{t.filters.severity}</legend>
              <div className={s.chips}>
                {SEVERITIES.map((v) => (
                  <Check
                    key={v}
                    name="severity"
                    value={v}
                    checked={filters.severity.includes(v)}
                    label={t.severity[v]}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset className={s.group}>
              <legend>{t.filters.ridiculousness}</legend>
              <div className={s.chips}>
                {RIDICULOUSNESS.map((v) => (
                  <Check
                    key={v}
                    name="ridiculousness"
                    value={v}
                    checked={filters.ridiculousness.includes(v)}
                    label={t.ridiculousness[v]}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset className={s.group}>
              <legend>{t.filters.category}</legend>
              {[...ORIGINS, null].map((origin) => (
                <div key={origin ?? 'none'} className={s.subgroup}>
                  <span className={s.subhead}>
                    {origin ? ORIGIN_LABELS[origin][locale] : t.filters.otherCategories}
                  </span>
                  <div className={s.chips}>
                    {CATEGORIES.filter((c) => c.origin === origin && c.id !== 'unclassifiable').map(
                      (c) => (
                        <Check
                          key={c.id}
                          name="category"
                          value={c.id}
                          checked={filters.category.includes(c.id)}
                          label={CATEGORY_LABELS[c.id][locale]}
                        />
                      ),
                    )}
                  </div>
                </div>
              ))}
            </fieldset>

            <fieldset className={s.group}>
              <legend>{t.filters.attributes}</legend>
              <div className={s.chips}>
                {ATTRIBUTES.map((a) => (
                  <Check
                    key={a.id}
                    name="attr"
                    value={a.id}
                    checked={filters.attributes.includes(a.id)}
                    label={ATTRIBUTE_LABELS[a.id][locale]}
                  />
                ))}
              </div>
            </fieldset>

            <PlaceFilter locale={locale} filters={filters} places={places} />

            <fieldset className={`${s.group} ${s.dates}`}>
              <Label.Root>
                <span>{t.filters.dateFrom}</span>
                <input type="date" name="from" className={ui.field} defaultValue={filters.from} />
              </Label.Root>
              <Label.Root>
                <span>{t.filters.dateTo}</span>
                <input type="date" name="to" className={ui.field} defaultValue={filters.to} />
              </Label.Root>
            </fieldset>

            <div className={s.sheetFoot}>
              <button
                type="button"
                className={ui.button}
                onClick={(e) => {
                  show(`${action}${toQueryString({ ...parseFilters({}), q: filters.q }, order)}`);
                  e.currentTarget.form?.querySelector<HTMLButtonElement>('[data-close]')?.click();
                }}
              >
                {t.filters.clear}
              </button>
              <button type="submit" className={ui.primary}>
                {t.filters.apply}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

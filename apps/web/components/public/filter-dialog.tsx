'use client';
// @feature Map And List Browsing (browse-map-and-list)
// The filter sheet (Radix Dialog, ADR 0010). It is a plain GET form, so it also works without
// JavaScript (the URL parser accepts repeated params); with JavaScript the result is pushed as
// the canonical URL. Filters apply to both the wall and the map.
import { Dialog } from 'radix-ui';
import { useRouter } from 'next/navigation';
import {
  activeFilterCount,
  parseFilters,
  toQueryString,
  type Filters,
  type WallOrder,
} from '@ra/core/browse/filters';
import type { NeighbourhoodOption } from '@ra/core/browse/queries';
import {
  ATTRIBUTES,
  CATEGORIES,
  CATEGORY_LABELS,
  ORIGIN_LABELS,
  ORIGINS,
  RIDICULOUSNESS,
  SEVERITIES,
} from '@ra/core/taxonomy';
import { messages, pick, type Locale } from '@/lib/i18n';
import s from './browse.module.css';

type Props = {
  locale: Locale;
  filters: Filters;
  order: WallOrder;
  neighbourhoods: NeighbourhoodOption[];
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
    <label className={s.check}>
      <input type="checkbox" name={name} value={value} defaultChecked={checked} />
      <span>{label}</span>
    </label>
  );
}

export function FilterDialog({ locale, filters, order, neighbourhoods }: Props) {
  const t = messages(locale);
  const router = useRouter();
  const count = activeFilterCount(filters);
  const action = `/${locale}`;

  return (
    <Dialog.Root>
      <Dialog.Trigger className={s.toolButton} data-active={count > 0 || undefined}>
        {t.filters.open}
        {count > 0 && <span className={s.badge}>{count}</span>}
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
              router.push(`${action}${toQueryString(next, order)}`, { scroll: false });
              // Close by clicking the (hidden) close button: keeps Radix in charge of focus.
              e.currentTarget.querySelector<HTMLButtonElement>('[data-close]')?.click();
            }}
          >
            <div className={s.sheetHead}>
              <Dialog.Title>{t.filters.title}</Dialog.Title>
              <Dialog.Close className={s.close} aria-label={t.filters.close} data-close>
                ×
              </Dialog.Close>
            </div>

            {/* Keep what the sheet does not edit. */}
            {filters.q && <input type="hidden" name="q" value={filters.q} />}
            {filters.bbox && <input type="hidden" name="bbox" value={filters.bbox.join(',')} />}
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
                    label={a[locale]}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset className={s.group}>
              <legend>{t.filters.neighbourhood}</legend>
              <select
                name="nbhd"
                multiple
                className={s.select}
                defaultValue={filters.neighbourhood}
                aria-label={t.filters.neighbourhood}
                size={Math.min(8, Math.max(3, neighbourhoods.length))}
              >
                {neighbourhoods.map((n) => (
                  <option key={n.slug} value={n.slug}>
                    {pick(locale, { el: n.nameEl, en: n.nameEn })} ({n.count})
                  </option>
                ))}
              </select>
            </fieldset>

            <fieldset className={`${s.group} ${s.dates}`}>
              <label>
                <span>{t.filters.dateFrom}</span>
                <input type="date" name="from" defaultValue={filters.from} />
              </label>
              <label>
                <span>{t.filters.dateTo}</span>
                <input type="date" name="to" defaultValue={filters.to} />
              </label>
            </fieldset>

            <div className={s.sheetFoot}>
              <button
                type="button"
                className={s.secondary}
                onClick={(e) => {
                  router.push(
                    `${action}${toQueryString({ ...parseFilters({}), q: filters.q }, order)}`,
                    {
                      scroll: false,
                    },
                  );
                  e.currentTarget.form?.querySelector<HTMLButtonElement>('[data-close]')?.click();
                }}
              >
                {t.filters.clear}
              </button>
              <button type="submit" className={s.primary}>
                {t.filters.apply}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

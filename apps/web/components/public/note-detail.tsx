// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature Public Visual Design (public-visual-design)
// A City Note's details, read like a post: a header line, the photo, the caption, then the facts
// and a small map. The full page and the intercepted panel or modal render the
// same markup.
import Link from 'next/link';
import { EMPTY_FILTERS, toQueryString } from '@city-notes/core/browse/filters';
import type { PublicCityNote } from '@city-notes/core/browse/queries';
import { ATTRIBUTE_LABELS, ATTRIBUTES, ORIGIN_LABELS } from '@city-notes/core/taxonomy';
import { shownCaption } from '@/lib/caption';
import { serverEnv } from '@/lib/env';
import { formatDate, messages, type Locale } from '@/lib/i18n';
import sign from '@/components/ui/sign.module.css';
import { addressLine, notePlaces, placeName } from '@/lib/places';
import { DetailControl } from './detail-control';
import { NoteMiniMap } from './note-mini-map';
import { categoryLabel, imgSrcSet } from './tile';
import s from './note.module.css';

export function NoteDetail({ locale, note }: { locale: Locale; note: PublicCityNote }) {
  const { id } = note;
  const t = messages(locale);
  const env = serverEnv();
  const caption = shownCaption(locale, note);
  const place = placeName(locale, note);
  const address = addressLine(locale, note);
  const places = notePlaces(locale, note);
  const attributes = ATTRIBUTES.filter((a) => note.attributes[a.id] === 'yes');

  return (
    <article className={s.note} data-origin={note.origin ?? 'none'}>
      <header className={s.head}>
        <DetailControl locale={locale} />
        <h1 className={s.title} tabIndex={-1}>
          <span className={s.category}>
            <span className={s.dot} aria-hidden />
            {categoryLabel(locale, note.category)}
          </span>{' '}
          {place && <span className={s.place}>{place}</span>}
        </h1>
      </header>
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed variants from the immutable /img route */}
      <img
        className={s.photo}
        src={`/img/${id}/1600.webp`}
        srcSet={imgSrcSet(id)}
        sizes="(min-width: 60rem) 50vw, 100vw"
        alt={caption}
        fetchPriority="high"
      />
      <div className={s.text}>
        <p className={s.caption} data-testid="caption">
          {caption}
        </p>
        <dl className={s.facts}>
          {note.origin && (
            <div>
              <dt>{t.note.origin}</dt>
              <dd>{ORIGIN_LABELS[note.origin][locale]}</dd>
            </div>
          )}
          {note.severity && (
            <div>
              <dt>{t.note.severity}</dt>
              <dd data-severity={note.severity}>{t.severity[note.severity]}</dd>
            </div>
          )}
          {note.ridiculousness && (
            <div>
              <dt>{t.note.ridiculousness}</dt>
              <dd>{t.ridiculousness[note.ridiculousness]}</dd>
            </div>
          )}
          {address && (
            <div className={s.address}>
              <dt>{t.note.address}</dt>
              <dd>{address}</dd>
            </div>
          )}
          {places.length > 0 && (
            <div>
              <dt>{t.note.places}</dt>
              <dd className={s.places}>
                {places.map((p) => (
                  <Link
                    key={p.level}
                    className={`${sign.plate} ${s.placePlate}`}
                    lang={locale}
                    title={t.places[p.level]}
                    href={`/${locale}${toQueryString({ ...EMPTY_FILTERS, [p.level]: [p.slug] })}`}
                  >
                    {p.name}
                  </Link>
                ))}
              </dd>
            </div>
          )}
          <div>
            <dt>{t.note.captured}</dt>
            <dd>
              <time dateTime={note.capturedAt}>{formatDate(locale, note.capturedAt)}</time>
            </dd>
          </div>
        </dl>
        {attributes.length > 0 && (
          <section className={s.attributes} aria-label={t.note.attributes}>
            {attributes.map((a) => (
              <span key={a.id}>{ATTRIBUTE_LABELS[a.id][locale]}</span>
            ))}
          </section>
        )}
        <NoteMiniMap
          className={s.mini}
          lon={note.lon}
          lat={note.lat}
          origin={note.origin}
          label={[t.note.location, address || place].filter(Boolean).join(': ')}
          styles={{
            light: env.NEXT_PUBLIC_MAP_STYLE_LIGHT,
            dark: env.NEXT_PUBLIC_MAP_STYLE_DARK,
          }}
        />
      </div>
    </article>
  );
}

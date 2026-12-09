// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// A City Note's details: the photo with the Joke, Caption, the facts, Remark and a small map. The
// full page and the intercepted panel or modal render the same markup.
import Link from 'next/link';
import { EMPTY_FILTERS, toQueryString } from '@city-notes/core/browse/filters';
import type { PublicCityNote } from '@city-notes/core/browse/queries';
import { ATTRIBUTE_LABELS, ATTRIBUTES, ORIGIN_LABELS } from '@city-notes/core/taxonomy';
import { serverEnv } from '@/lib/env';
import { formatDate, messages, pick, type Locale } from '@/lib/i18n';
import { addressLine, notePlaces, placeName } from '@/lib/places';
import { NoteMiniMap } from './note-mini-map';
import print from './print.module.css';
import { categoryLabel, imgSrcSet } from './tile';
import s from './note.module.css';

export function NoteDetail({ locale, note }: { locale: Locale; note: PublicCityNote }) {
  const { id } = note;
  const t = messages(locale);
  const env = serverEnv();
  const caption = pick(locale, note.caption);
  const joke = pick(locale, note.joke);
  const place = placeName(locale, note);
  const address = addressLine(locale, note);
  const places = notePlaces(locale, note);
  const attributes = ATTRIBUTES.filter((a) => note.attributes[a.id] === 'yes');

  return (
    <article className={s.noteBox}>
      <div className={s.note} data-origin={note.origin ?? 'none'}>
        <figure className={`${print.print} ${s.figure}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- fixed variants from the immutable /img route */}
          <img
            className={s.photo}
            src={`/img/${id}/1600.webp`}
            srcSet={imgSrcSet(id)}
            sizes="(min-width: 60rem) 60vw, 100vw"
            alt={caption}
            fetchPriority="high"
          />
          <figcaption className={s.joke}>{joke}</figcaption>
        </figure>
        <div className={s.text}>
          <h1 className={s.caption} tabIndex={-1}>
            {caption}
          </h1>
          <dl className={s.facts}>
            <div>
              <dt>{t.note.category}</dt>
              <dd>
                <span className={s.dot} aria-hidden />
                {categoryLabel(locale, note.category)}
              </dd>
            </div>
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
              <div>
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
                <span key={a.id} className={s.tag}>
                  {ATTRIBUTE_LABELS[a.id][locale]}
                </span>
              ))}
            </section>
          )}
          {note.remark && (
            <blockquote className={s.remark}>
              <span className={s.remarkLabel}>{t.note.remark}</span>
              <p>{note.remark}</p>
            </blockquote>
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
      </div>
    </article>
  );
}

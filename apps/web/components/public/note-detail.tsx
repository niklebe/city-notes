// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature Public Visual Design (public-visual-design)
// @feature City Note Reports (city-note-reports)
// @feature Legal Notices (legal-notices)
// A City Note's details, read like a post: a header line, the photo, the caption, then the facts
// as tags, the address, the places as one line of links, the Attributes as chips and a small map.
// Each tag and chip names its kind in a hover tooltip ("Origin: Neglect").
// The full page and the intercepted panel or modal render the same markup.
import { ExternalLink, Gauge, Laugh, MapPin } from 'lucide-react';
import Link from 'next/link';
import { EMPTY_FILTERS, toQueryString } from '@city-notes/core/browse/filters';
import type { PublicCityNote } from '@city-notes/core/browse/queries';
import { ATTRIBUTE_LABELS, ATTRIBUTES, ORIGIN_LABELS, SEVERITIES } from '@city-notes/core/taxonomy';
import { captionSource, shownCaption } from '@/lib/caption';
import { serverEnv } from '@/lib/env';
import { formatDate, messages, type Locale } from '@/lib/i18n';
import { addressLine, notePlaces, placeName } from '@/lib/places';
import { TagTip } from '@/components/ui/icon-button';
import { DetailControl } from './detail-control';
import { NoteHead } from './note-head';
import { NoteMiniMap } from './note-mini-map';
import { ReportDialog } from './report-dialog';
import { AttributeIcon, OriginIcon } from './taxonomy-icons';
import { imgSrcSet, imgUrl } from '@/lib/img';
import { categoryLabel } from './tile';
import s from './note.module.css';

/** Where the point is in Google Maps; nothing loads from Google until the link is followed. */
export const googleMapsUrl = (lat: number, lon: number) =>
  `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;

export function NoteDetail({ locale, note }: { locale: Locale; note: PublicCityNote }) {
  const { id } = note;
  const t = messages(locale);
  const env = serverEnv();
  const caption = shownCaption(locale, note);
  const place = placeName(locale, note);
  const address = addressLine(locale, note);
  const places = notePlaces(locale, note);
  const attributes = ATTRIBUTES.filter((a) => note.attributes[a.id] === 'yes');

  const mapsUrl = googleMapsUrl(note.lat, note.lon);
  const step = note.severity ? SEVERITIES.indexOf(note.severity) + 1 : 0;

  return (
    <article className={s.note} data-origin={note.origin ?? 'none'}>
      <NoteHead
        control={<DetailControl locale={locale} />}
        category={note.category}
        categoryKind={t.note.category}
        categoryLabel={categoryLabel(locale, note.category)}
        origin={note.origin}
        sub={place}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- fixed variants from the immutable /img route */}
      <img
        className={s.photo}
        src={imgUrl(id, 1600, note.photoVersion)}
        srcSet={imgSrcSet(id, note.photoVersion)}
        sizes="(min-width: 60rem) 50vw, 100vw"
        alt={caption}
        fetchPriority="high"
      />
      <div className={s.text}>
        <p className={s.caption} data-testid="caption">
          {caption}
        </p>
        {captionSource(locale, note) === 'generated' && (
          <p className={s.aiCaption}>
            <TagTip value={t.note.aiCaptionTip}>
              <span>{t.note.aiCaption}</span>
            </TagTip>
          </p>
        )}
        <ul className={s.tags}>
          {note.origin && (
            <TagTip kind={t.note.origin} value={ORIGIN_LABELS[note.origin][locale]}>
              <li className={`${s.tag} ${s.origin}`}>
                <OriginIcon of={note.origin} size={16} aria-hidden strokeWidth={1.75} />
                <span className="visually-hidden">{t.note.origin}: </span>
                {ORIGIN_LABELS[note.origin][locale]}
              </li>
            </TagTip>
          )}
          {note.severity && (
            <TagTip
              kind={t.note.severity}
              value={`${t.severity[note.severity]}, ${t.note.stepOf(step)}`}
            >
              <li className={s.tag} data-severity={note.severity}>
                <Gauge size={16} aria-hidden strokeWidth={1.75} />
                <span className="visually-hidden">{t.note.severity}: </span>
                {t.severity[note.severity]}
                <span className="visually-hidden">, {t.note.stepOf(step)}</span>
                <span className={s.meter} aria-hidden data-step={step}>
                  <i />
                  <i />
                  <i />
                </span>
              </li>
            </TagTip>
          )}
          {note.ridiculousness && (
            <TagTip kind={t.note.ridiculousness} value={t.ridiculousness[note.ridiculousness]}>
              <li className={`${s.tag} ${s.ridiculous}`} data-level={note.ridiculousness}>
                <Laugh size={16} aria-hidden strokeWidth={1.75} />
                <span className="visually-hidden">{t.note.ridiculousness}: </span>
                {t.ridiculousness[note.ridiculousness]}
              </li>
            </TagTip>
          )}
        </ul>
        {address && (
          <p className={s.address}>
            <MapPin size={16} aria-hidden strokeWidth={1.75} />
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
              <span className="visually-hidden">{t.note.address}: </span>
              {address}
              <span className="visually-hidden"> ({t.note.openInMaps})</span>
            </a>
            <ExternalLink size={14} aria-hidden strokeWidth={1.75} />
          </p>
        )}
        {places.length > 0 && (
          <p className={s.places}>
            <span className="visually-hidden">{t.note.places}: </span>
            {places.map((p, i) => (
              <span key={p.level}>
                {i > 0 && (
                  <span aria-hidden className={s.dot}>
                    {' · '}
                  </span>
                )}
                <Link
                  lang={locale}
                  title={t.places[p.level]}
                  href={`/${locale}${toQueryString({ ...EMPTY_FILTERS, [p.level]: [p.slug] })}`}
                >
                  {p.name}
                </Link>
              </span>
            ))}
          </p>
        )}
        <p className={s.captured}>
          {t.note.captured}{' '}
          <time dateTime={note.capturedAt}>{formatDate(locale, note.capturedAt)}</time>
        </p>
        {attributes.length > 0 && (
          <ul className={s.chips} aria-label={t.note.attributes}>
            {attributes.map((a) => (
              <TagTip key={a.id} kind={t.note.attribute} value={ATTRIBUTE_LABELS[a.id][locale]}>
                <li className={s.chip}>
                  <AttributeIcon of={a.id} size={16} aria-hidden strokeWidth={1.75} />
                  {ATTRIBUTE_LABELS[a.id][locale]}
                </li>
              </TagTip>
            ))}
          </ul>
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
          mapsUrl={mapsUrl}
          labels={{
            openInMaps: t.note.openInMaps,
            fullScreen: t.note.fullScreenMap,
            close: t.note.close,
          }}
        />
        <ReportDialog locale={locale} noteId={id} siteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
      </div>
    </article>
  );
}

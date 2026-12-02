// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Places (city-note-places)
// @feature City Configuration (city-configuration)
// A City Note's shareable page: large photo, Caption, Joke, Category and Origin, Severity,
// Ridiculousness, Attributes, Remark, Captured at, street address, places (each linking to the
// wall filtered by it) and a small map, plus social preview metadata (the photo and the Caption)
// for messaging apps.
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EMPTY_FILTERS, toQueryString } from '@city-notes/core/browse/filters';
import { ATTRIBUTE_LABELS, ATTRIBUTES, ORIGIN_LABELS } from '@city-notes/core/taxonomy';
import { MiniMapLazy } from '@/components/public/mini-map-lazy';
import { categoryLabel, imgSrcSet } from '@/components/public/tile';
import { serverEnv } from '@/lib/env';
import { formatDate, intlLocale, isLocale, LOCALES, messages, pick } from '@/lib/i18n';
import { addressLine, notePlaces, placeName } from '@/lib/places';
import { cachedPublicNote } from '@/lib/public-data';
import s from './note.module.css';

type Props = PageProps<'/[lang]/notes/[id]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const note = await cachedPublicNote(id);
  if (!note) notFound();
  const caption = pick(lang, note.caption);
  const title = [categoryLabel(lang, note.category), placeName(lang, note)]
    .filter(Boolean)
    .join(' · ');
  const image = {
    url: `/img/${id}/1600.webp`,
    width: 1600,
    type: 'image/webp',
    alt: caption,
  };
  return {
    metadataBase: new URL(serverEnv().SITE_URL),
    title,
    description: caption,
    alternates: {
      canonical: `/${lang}/notes/${id}`,
      languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}/notes/${id}`])),
    },
    openGraph: {
      type: 'article',
      siteName: messages(lang).site.name,
      title,
      description: caption,
      url: `/${lang}/notes/${id}`,
      locale: intlLocale(lang).replace('-', '_'),
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description: caption, images: [image.url] },
  };
}

async function Detail({ params }: Props) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const note = await cachedPublicNote(id);
  if (!note) notFound();
  const t = messages(lang);
  const env = serverEnv();
  const caption = pick(lang, note.caption);
  const joke = pick(lang, note.joke);
  const place = placeName(lang, note);
  const address = addressLine(lang, note);
  const attributes = ATTRIBUTES.filter((a) => note.attributes[a.id] === 'yes');

  return (
    <article className={s.note} data-origin={note.origin ?? 'none'}>
      <Link className={s.back} href={`/${lang}`}>
        ← {t.note.back}
      </Link>
      <figure className={s.figure}>
        {/* eslint-disable-next-line @next/next/no-img-element -- fixed variants from the immutable /img route */}
        <img
          className={s.photo}
          src={`/img/${id}/1600.webp`}
          srcSet={imgSrcSet(id)}
          sizes="(min-width: 60rem) 60vw, 100vw"
          alt={caption}
          fetchPriority="high"
        />
      </figure>
      <div className={s.text}>
        <p className={s.joke}>{joke}</p>
        <h1 className={s.caption}>{caption}</h1>
        <dl className={s.facts}>
          <div>
            <dt>{t.note.category}</dt>
            <dd>
              <span className={s.dot} aria-hidden />
              {categoryLabel(lang, note.category)}
            </dd>
          </div>
          {note.origin && (
            <div>
              <dt>{t.note.origin}</dt>
              <dd>{ORIGIN_LABELS[note.origin][lang]}</dd>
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
          {notePlaces(lang, note).map((p) => (
            <div key={p.level}>
              <dt>{t.places[p.level]}</dt>
              <dd className={s.place}>
                <Link href={`/${lang}${toQueryString({ ...EMPTY_FILTERS, [p.level]: [p.slug] })}`}>
                  {p.name}
                </Link>
              </dd>
            </div>
          ))}
          <div>
            <dt>{t.note.captured}</dt>
            <dd>
              <time dateTime={note.capturedAt}>{formatDate(lang, note.capturedAt)}</time>
            </dd>
          </div>
        </dl>
        {attributes.length > 0 && (
          <section className={s.attributes} aria-label={t.note.attributes}>
            {attributes.map((a) => (
              <span key={a.id} className={s.tag}>
                {ATTRIBUTE_LABELS[a.id][lang]}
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
        <div className={s.mini}>
          <MiniMapLazy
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

export default function NotePage(props: Props) {
  return (
    <main className={s.page}>
      <Suspense fallback={<p>…</p>}>
        <Detail {...props} />
      </Suspense>
    </main>
  );
}

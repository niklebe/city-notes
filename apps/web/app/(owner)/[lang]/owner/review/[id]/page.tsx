// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature Owner Interface Language (owner-interface-language)
// One City Note in review: photo, why it is here, what each layer said, the Override form and
// the Publish / Hide / Retry actions. Works without JavaScript (plain forms + Server Actions).
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getReviewNote, type ReviewItem } from '@city-notes/core/owner-review';
import { ATTRIBUTES, CATEGORIES, RIDICULOUSNESS, SEVERITIES } from '@city-notes/core/taxonomy';
import { CAPTION_MAX_CHARS, JOKE_MAX_CHARS } from '@city-notes/core/analysis/types';
import { database } from '@/lib/db';
import { formatDateTime, messages, pick } from '@/lib/i18n';
import { toLocale, type Locale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { requireOwnerPage } from '@/lib/owner';
import { addressLine } from '@/lib/places';
import { reviewLabels } from '../labels';
import s from '../review.module.css';
import { hide, publish, retry, saveOverrides } from './actions';

type Props = PageProps<'/[lang]/owner/review/[id]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: ownerMessages(toLocale((await params).lang)).titles.reviewNote };
}

const pct = (n: number | undefined) => (n === undefined ? '—' : `${Math.round(n * 100)}%`);

/** The street in the locale's script, or where its lookup stands. */
function addressState(locale: Locale, a: ReviewItem['address']) {
  const t = ownerMessages(locale).review;
  if (!a.lookedUpAt) return t.addressPending;
  const line = addressLine(locale, {
    addressRoadEl: a.roadEl,
    addressRoadEn: a.roadEn,
    addressHouseNumber: a.houseNumber,
    addressPostcode: a.postcode,
  });
  return line || t.noAddress;
}

function Facts({ locale, n }: { locale: Locale; n: ReviewItem }) {
  const t = ownerMessages(locale).review;
  const { places, note } = messages(locale);
  const label = reviewLabels(locale);
  const tr = n.triage;
  const place = (el: string | null, en: string | null) => pick(locale, { el, en });
  const municipality = place(n.municipalityEl, n.municipalityEn);
  return (
    <dl className={s.facts}>
      <dt>{t.status}</dt>
      <dd>
        {label.status(n.status)}
        {n.hiddenAt ? ` · ${t.hiddenState}` : ''}
      </dd>
      {n.reviewReason && (
        <>
          <dt>{t.reason}</dt>
          <dd>{label.reason(n.reviewReason)}</dd>
        </>
      )}
      <dt>{t.captured}</dt>
      <dd>{formatDateTime(locale, n.capturedAt)}</dd>
      <dt>{places.neighbourhood}</dt>
      <dd className={s.place}>{place(n.neighbourhoodEl, n.neighbourhoodEn) || '—'}</dd>
      <dt>{places.quarter}</dt>
      <dd className={s.place}>{place(n.quarterEl, n.quarterEn) || '—'}</dd>
      <dt>{places.district}</dt>
      <dd className={s.place}>{place(n.districtEl, n.districtEn) || '—'}</dd>
      <dt>{places.municipality}</dt>
      <dd className={s.place}>{municipality || (n.outOfArea ? t.outsideAttica : '—')}</dd>
      <dt>{note.address}</dt>
      <dd>{addressState(locale, n.address)}</dd>
      {n.remark && (
        <>
          <dt>{ownerMessages(locale).capture.remark}</dt>
          <dd>{n.remark}</dd>
        </>
      )}
      <dt>{t.triage}</dt>
      <dd>
        {tr.model
          ? tr.errorClass
            ? t.unavailable(tr.errorClass)
            : [
                `${label.family(tr.family)} ${pct(tr.confidences?.family)}`,
                `${t.problemVisible(label.attributeValue(tr.problemVisible ? 'yes' : 'no'))} ${pct(tr.confidences?.problem_visible)}`,
                ...(tr.calibrated ? [] : [t.selfReported]),
                tr.model,
              ].join(' · ')
          : '—'}
      </dd>
      <dt>{t.judgement}</dt>
      <dd>
        {n.generated.model
          ? n.generated.errorClass
            ? t.failedLayer(n.generated.errorClass)
            : [
                label.category(n.generated.category),
                t.confidence(label.confidence(n.generated.confidence)),
                n.generated.model,
              ].join(' · ')
          : '—'}
      </dd>
      {n.agreement && (
        <>
          <dt>{t.agreement}</dt>
          <dd>{label.agreement(n.agreement)}</dd>
        </>
      )}
      {n.generated.observation && (
        <>
          <dt>{t.observation}</dt>
          <dd lang="en">{n.generated.observation}</dd>
        </>
      )}
      {n.qualityFlags.length > 0 && (
        <>
          <dt>{t.quality}</dt>
          <dd>{n.qualityFlags.map(label.quality).join(', ')}</dd>
        </>
      )}
      {n.duplicateOf && (
        <>
          <dt>{t.duplicate}</dt>
          <dd>
            <Link href={`/${locale}/owner/review/${n.duplicateOf}`}>{t.duplicateLink}</Link>
          </dd>
        </>
      )}
    </dl>
  );
}

function SelectField(props: {
  locale: Locale;
  name: string;
  label: string;
  options: readonly string[];
  override: string | null;
  generated: string | null;
  optionLabel: (id: string | null) => string;
}) {
  const t = ownerMessages(props.locale).review;
  return (
    <div className={s.field}>
      <label htmlFor={props.name}>{props.label}</label>
      <select
        id={props.name}
        name={props.name}
        className={s.select}
        defaultValue={props.override ?? ''}
      >
        <option value="">{t.generated(props.optionLabel(props.generated))}</option>
        {props.options.map((o) => (
          <option key={o} value={o}>
            {props.optionLabel(o)}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextField(props: {
  locale: Locale;
  name: string;
  label: string;
  max: number;
  override: string | null;
  generated: string | null;
}) {
  const t = ownerMessages(props.locale).review;
  return (
    <div className={s.field}>
      <label htmlFor={props.name}>{props.label}</label>
      <textarea
        id={props.name}
        name={props.name}
        className={s.textarea}
        maxLength={props.max}
        defaultValue={props.override ?? ''}
        placeholder={props.generated ?? ''}
      />
      <span className={s.generated}>
        {t.generated(props.generated ?? '—')} {props.override ? t.overridden : ''}
      </span>
    </div>
  );
}

async function Detail({ params, searchParams }: Props) {
  const { lang, id } = await params;
  const locale = await requireOwnerPage(lang);
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const n = await getReviewNote(database().db, id);
  if (!n) notFound();
  const o = n.override;
  const g = n.generated;
  const t = ownerMessages(locale).review;
  const pub = messages(locale);
  const label = reviewLabels(locale);
  const done = typeof sp.done === 'string' ? t.done[sp.done] : undefined;
  const error = typeof sp.error === 'string' ? t.errors[sp.error] : undefined;
  const { facesVisible: faces, platesVisible: plates } = n.triage;

  return (
    <div className="flow">
      <Link className={s.back} href={`/${locale}/owner/review`}>
        {t.back}
      </Link>
      {done && (
        <p className={s.notice} role="status">
          {done}
        </p>
      )}
      {error && (
        <p className={s.warning} role="alert">
          {error}
        </p>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- immutable /img route */}
      <img className={s.photo} src={`/img/${n.id}/800.webp`} alt={g.observation ?? t.photoAlt} />
      {(faces || plates) && (
        <p className={s.warning}>
          {faces && plates ? t.facesAndPlates : faces ? t.faces : t.plates}
        </p>
      )}
      <Facts locale={locale} n={n} />

      <div className={s.actions}>
        {n.status !== 'published' && (
          <form action={publish.bind(null, locale, n.id)}>
            <button className={`${s.button} ${s.primary}`}>{t.publish}</button>
          </form>
        )}
        <form action={hide.bind(null, locale, n.id, !n.hiddenAt)}>
          <button className={s.button}>{n.hiddenAt ? t.unhide : t.hide}</button>
        </form>
        <form action={retry.bind(null, locale, n.id)}>
          <button className={s.button}>{t.retry}</button>
        </form>
      </div>

      <form
        className={s.form}
        action={saveOverrides.bind(null, locale, n.id)}
        aria-label={t.overrides}
      >
        <h2>{t.overrides}</h2>
        <SelectField
          locale={locale}
          name="category"
          label={pub.note.category}
          options={CATEGORIES.map((c) => c.id)}
          optionLabel={label.category}
          override={o.category}
          generated={g.category}
        />
        <div className={s.grid2}>
          <SelectField
            locale={locale}
            name="severity"
            label={pub.note.severity}
            options={SEVERITIES}
            optionLabel={label.severity}
            override={o.severity}
            generated={g.severity}
          />
          <SelectField
            locale={locale}
            name="ridiculousness"
            label={pub.note.ridiculousness}
            options={RIDICULOUSNESS}
            optionLabel={label.ridiculousness}
            override={o.ridiculousness}
            generated={g.ridiculousness}
          />
        </div>
        <div className={s.grid2}>
          <TextField
            locale={locale}
            name="captionEl"
            label={t.captionIn.el}
            max={CAPTION_MAX_CHARS}
            override={o.captionEl}
            generated={g.captionEl}
          />
          <TextField
            locale={locale}
            name="captionEn"
            label={t.captionIn.en}
            max={CAPTION_MAX_CHARS}
            override={o.captionEn}
            generated={g.captionEn}
          />
          <TextField
            locale={locale}
            name="jokeEl"
            label={t.jokeIn.el}
            max={JOKE_MAX_CHARS}
            override={o.jokeEl}
            generated={g.jokeEl}
          />
          <TextField
            locale={locale}
            name="jokeEn"
            label={t.jokeIn.en}
            max={JOKE_MAX_CHARS}
            override={o.jokeEn}
            generated={g.jokeEn}
          />
        </div>
        <fieldset className={s.attributes}>
          <legend className={s.legend}>{pub.note.attributes}</legend>
          {ATTRIBUTES.map((a) => {
            const generated = label.attributeValue(n.triage.attributes?.[a.id]);
            const current = o.attributes?.[a.id] ?? 'generated';
            return (
              <div key={a.id} className={s.attrRow} role="radiogroup" aria-label={a.labels[locale]}>
                <span>{a.labels[locale]}</span>
                <span className={s.segmented}>
                  {(['generated', 'yes', 'no', 'unsure'] as const).map((v) => (
                    <label key={v}>
                      <input
                        type="radio"
                        name={`attr:${a.id}`}
                        value={v}
                        defaultChecked={current === v}
                      />
                      <span>{v === 'generated' ? t.auto(generated) : label.attributeValue(v)}</span>
                    </label>
                  ))}
                </span>
              </div>
            );
          })}
        </fieldset>
        <div className={s.actions}>
          <button className={`${s.button} ${s.primary}`}>{t.save}</button>
        </div>
        {n.status === 'needs-review' && <p className={s.generated}>{t.categoryPublishes}</p>}
      </form>
    </div>
  );
}

export default function ReviewDetailPage(props: Props) {
  return (
    <main className={`u-container ${s.page}`}>
      <Suspense fallback={null}>
        <Detail {...props} />
      </Suspense>
    </main>
  );
}

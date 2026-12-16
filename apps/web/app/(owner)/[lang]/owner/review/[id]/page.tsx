// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Owner Dashboard (owner-dashboard)
// @feature Place Search (place-search)
// @feature City Note Reports (city-note-reports)
// One City Note in review: photo, why it is here, what each layer said, the Override form and
// the Publish / Hide / Retry actions: plain forms and Server Actions. The Override form's Radix
// fields need JavaScript.
import type { Metadata } from 'next';
import Link from 'next/link';
import { Label } from 'radix-ui';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getReviewNote, type ReviewItem } from '@city-notes/core/owner-review';
import { openReportsFor, type OpenReport } from '@city-notes/core/reports';
import {
  ATTRIBUTE_LABELS,
  ATTRIBUTES,
  CATEGORIES,
  RIDICULOUSNESS,
  SEVERITIES,
} from '@city-notes/core/taxonomy';
import { originOf } from '@city-notes/core/taxonomy';
import { CAPTION_MAX_CHARS } from '@city-notes/core/analysis/types';
import { BackLink } from '@/components/ui/back-link';
import { NoteHead } from '@/components/public/note-head';
import { imgUrl } from '@/lib/img';
import { More } from '@/components/ui/more';
import { RadioGroup } from '@/components/ui/radio-group';
import { Select } from '@/components/ui/select';
import { SubmitButton } from '@/components/ui/submit-button';
import ui from '@/components/ui/ui.module.css';
import { city } from '@/lib/city';
import { database } from '@/lib/db';
import { formatDateTime, messages, pick } from '@/lib/i18n';
import { toLocale, type Locale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import { requireOwnerPage } from '@/lib/owner';
import { addressLine } from '@/lib/places';
import { reviewLabels } from '../labels';
import s from '../review.module.css';
import { serverEnv } from '@/lib/env';
import { LocationEditor } from './location-editor';
import { blur, changePhoto, hide, publish, retry, saveOverrides } from './actions';
import { BlurEditor } from './blur-editor';
import { ChangePhoto } from './change-photo';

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
    addressRoadLocal: a.roadLocal,
    addressRoadLatin: a.roadLatin,
    addressHouseNumber: a.houseNumber,
    addressPostcode: a.postcode,
  });
  return line || t.noAddress;
}

function Facts({ locale, n, reports }: { locale: Locale; n: ReviewItem; reports: OpenReport[] }) {
  const t = ownerMessages(locale).review;
  const rt = ownerMessages(locale).reports;
  const { places, note } = messages(locale);
  const label = reviewLabels(locale);
  const tr = n.triage;
  const place = (names: Record<string, string> | null) => pick(locale, names);
  const municipality = place(n.municipalityNames);
  const head = (
    <>
      <dt>{t.status}</dt>
      <dd>
        {label.status(n.status)}
        {n.hiddenAt ? ` · ${t.hiddenState}` : ''}
      </dd>
      {reports.length > 0 && (
        <>
          <dt>{rt.heading}</dt>
          <dd data-testid="open-reports">
            {reports.map((r) => `${rt.reviewTag}: ${rt.reasons[r.reason]}`).join(' · ')}
            {' · '}
            <Link href={`/${locale}/owner/reports`} prefetch={false}>
              {rt.reviewLink}
            </Link>
          </dd>
        </>
      )}
      {n.reviewReason && (
        <>
          <dt>{t.reason}</dt>
          <dd>{label.reason(n.reviewReason)}</dd>
        </>
      )}
      <dt>{t.captured}</dt>
      <dd>{formatDateTime(locale, n.capturedAt)}</dd>
      <dt>{places.neighbourhood}</dt>
      <dd>{place(n.neighbourhoodNames) || '—'}</dd>
    </>
  );
  const rest = (
    <>
      <dt>{places.quarter}</dt>
      <dd>{place(n.quarterNames) || '—'}</dd>
      <dt>{places.district}</dt>
      <dd>{place(n.districtNames) || '—'}</dd>
      <dt>{places.municipality}</dt>
      <dd>{municipality || (n.outOfArea ? t.outOfArea : '—')}</dd>
      <dt>{note.address}</dt>
      <dd>{addressState(locale, n.address)}</dd>
      {n.remark && (
        <>
          <dt>{ownerMessages(locale).capture.remark}</dt>
          <dd>
            {n.remark}
            <br />
            <small>{t.remarkIsCaption}</small>
          </dd>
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
    </>
  );
  return (
    <More as="dl" className={s.facts} head={head} rest={rest} more={t.seeMore} less={t.seeLess} />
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
      <Label.Root htmlFor={props.name}>{props.label}</Label.Root>
      <Select
        id={props.name}
        name={props.name}
        defaultValue={props.override ?? ''}
        emptyLabel={t.generated(props.optionLabel(props.generated))}
        options={props.options.map((o) => ({ value: o, label: props.optionLabel(o) }))}
      />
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
      <Label.Root htmlFor={props.name}>{props.label}</Label.Root>
      <textarea
        id={props.name}
        name={props.name}
        className={`${ui.field} ${s.textarea}`}
        maxLength={props.max}
        defaultValue={props.override ?? ''}
        placeholder={props.generated ?? ''}
      />
      {props.override && (
        <span className={s.generated}>
          {t.generated(props.generated ?? '—')} {t.overridden}
        </span>
      )}
    </div>
  );
}

async function Detail({ params, searchParams }: Props) {
  const { lang, id } = await params;
  const locale = await requireOwnerPage(lang);
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [n, reports] = await Promise.all([
    getReviewNote(database().db, id),
    openReportsFor(database().db, id),
  ]);
  if (!n) notFound();
  const o = n.override;
  const g = n.generated;
  const t = ownerMessages(locale).review;
  const pub = messages(locale);
  const label = reviewLabels(locale);
  const done = typeof sp.done === 'string' ? t.done[sp.done] : undefined;
  const error = typeof sp.error === 'string' ? t.errors[sp.error] : undefined;
  // Either layer seeing a face or plate shows the warning (L3 holds on either, ADR 0033).
  const faces = Boolean(n.triage.facesVisible || g.facesVisible);
  const plates = Boolean(n.triage.platesVisible || g.platesVisible);
  const category = o.category ?? g.category;
  const place = pick(locale, n.neighbourhoodNames) || pick(locale, n.quarterNames);
  const attributeRows = ATTRIBUTES.map((a) => {
    const generated = label.attributeValue(n.triage.attributes?.[a.id]);
    const current = o.attributes?.[a.id] ?? 'generated';
    return (
      <div key={a.id} className={s.attrRow}>
        <span>{ATTRIBUTE_LABELS[a.id][locale]}</span>
        <RadioGroup
          name={`attr:${a.id}`}
          defaultValue={current}
          aria-label={ATTRIBUTE_LABELS[a.id][locale]}
          options={(['generated', 'yes', 'no', 'unsure'] as const).map((v) => ({
            value: v,
            label: v === 'generated' ? t.auto(generated) : label.attributeValue(v),
          }))}
        />
      </div>
    );
  });
  const env = serverEnv();

  return (
    <div className="flow">
      <NoteHead
        control={<BackLink label={t.back} href={`/${locale}/owner/review`} />}
        category={category}
        categoryLabel={label.category(category)}
        categoryKind={pub.note.category}
        origin={category ? originOf(category) : null}
        sub={[place, label.status(n.status)].filter(Boolean).join(' · ')}
      />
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
      <div className={s.photoBox}>
        {/* eslint-disable-next-line @next/next/no-img-element -- immutable /img route */}
        <img
          className={s.photo}
          src={imgUrl(n.id, 800, n.photoVersion)}
          alt={g.observation ?? t.photoAlt}
        />
        <div className={s.photoActions}>
          <BlurEditor
            src={imgUrl(n.id, 1600, n.photoVersion)}
            alt={g.observation ?? t.photoAlt}
            action={blur.bind(null, locale, n.id)}
            text={t.blur}
          />
          <ChangePhoto action={changePhoto.bind(null, locale, n.id)} label={t.changePhoto} />
        </div>
      </div>
      {(faces || plates) && (
        <p className={s.warning}>
          {faces && plates ? t.facesAndPlates : faces ? t.faces : t.plates}
        </p>
      )}
      <Facts locale={locale} n={n} reports={reports} />
      <LocationEditor
        locale={locale}
        noteId={n.id}
        initial={{ lat: n.location.y, lon: n.location.x }}
        styleUrl={env.NEXT_PUBLIC_MAP_STYLE_LIGHT}
        placeSearchUrl={env.PLACE_SEARCH_URL}
      />

      <div className={s.actions}>
        {n.status !== 'published' && (
          <form action={publish.bind(null, locale, n.id)}>
            <button className={ui.primary}>{t.publish}</button>
          </form>
        )}
        <form action={hide.bind(null, locale, n.id, !n.hiddenAt)}>
          <button className={ui.button}>{n.hiddenAt ? t.unhide : t.hide}</button>
        </form>
        <form action={retry.bind(null, locale, n.id)}>
          <button className={ui.button}>{t.retry}</button>
        </form>
      </div>

      {/* Keyed by what is saved: Radix fields would keep a form reset's old values. */}
      <form
        key={JSON.stringify(o)}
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
          {city.languages.map((language) => (
            <TextField
              key={language}
              locale={locale}
              name={`caption.${language}`}
              label={t.captionIn(city.languageDefs[language]!.nativeName)}
              max={CAPTION_MAX_CHARS}
              override={o.caption?.[language] ?? null}
              generated={g.caption?.[language] ?? null}
            />
          ))}
        </div>
        <fieldset className={s.attributes}>
          <legend className={s.legend}>{pub.note.attributes}</legend>
          <More
            className={s.attributes}
            head={attributeRows.slice(0, 3)}
            rest={attributeRows.slice(3)}
            more={t.seeAllAttributes(attributeRows.length)}
            less={t.seeLess}
          />
        </fieldset>
        <div className={s.actions}>
          <SubmitButton primary>{t.save}</SubmitButton>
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

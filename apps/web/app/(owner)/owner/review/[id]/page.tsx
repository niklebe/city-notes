// @feature City Note Analysis (city-note-analysis)
// @feature City Note Places (city-note-places)
// One City Note in review: photo, why it is here, what each layer said, the Override form and
// the Publish / Hide / Retry actions. Works without JavaScript (plain forms + Server Actions).
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getReviewNote, type ReviewItem } from '@ra/core/owner-review';
import { ATTRIBUTES, CATEGORIES, RIDICULOUSNESS, SEVERITIES } from '@ra/core/taxonomy';
import { CAPTION_MAX_CHARS, JOKE_MAX_CHARS } from '@ra/core/analysis/types';
import { database } from '@/lib/db';
import { requireOwnerPage } from '@/lib/owner';
import { humanise, reasonLabel } from '../labels';
import s from '../review.module.css';
import { hide, publish, retry, saveOverrides } from './actions';

export const metadata = { title: 'Review City Note · Rediculous Athens', robots: 'noindex' };

const DONE: Record<string, string> = {
  saved: 'Overrides saved.',
  published: 'Published.',
  hidden: 'Hidden from all public views.',
  unhidden: 'Visible again.',
  retrying: 'Analysis restarted. Reload in a minute to see the new result.',
};
const ERRORS: Record<string, string> = {
  invalid: 'Some values were not accepted.',
  'not-found': 'This City Note no longer exists.',
  'not-publishable': 'Cannot publish: it needs a real Category and a Caption in both languages.',
};

const pct = (n: number | undefined) => (n === undefined ? '—' : `${Math.round(n * 100)}%`);

/** The street as stored (Greek), or where its lookup stands. */
function addressState(a: ReviewItem['address']) {
  if (!a.lookedUpAt) return 'pending';
  if (!a.road) return 'no address';
  return [[a.road, a.houseNumber].filter(Boolean).join(' '), a.postcode].filter(Boolean).join(', ');
}

function Facts({ n }: { n: ReviewItem }) {
  const t = n.triage;
  return (
    <dl className={s.facts}>
      <dt>Status</dt>
      <dd>
        {n.status}
        {n.hiddenAt ? ' · hidden' : ''}
      </dd>
      {n.reviewReason && (
        <>
          <dt>Reason</dt>
          <dd>{reasonLabel(n.reviewReason)}</dd>
        </>
      )}
      <dt>Captured</dt>
      <dd>{n.capturedAt.toLocaleString('en-GB', { timeZone: 'Europe/Athens' })}</dd>
      <dt>Neighbourhood</dt>
      <dd>{n.neighbourhoodEn ?? '—'}</dd>
      <dt>Quarter</dt>
      <dd>{n.quarterEn ?? '—'}</dd>
      <dt>District</dt>
      <dd>{n.districtEn ?? '—'}</dd>
      <dt>Municipality</dt>
      <dd>{n.municipalityEn ?? (n.outOfArea ? 'Outside Attica' : '—')}</dd>
      <dt>Address</dt>
      <dd>{addressState(n.address)}</dd>
      {n.remark && (
        <>
          <dt>Remark</dt>
          <dd>{n.remark}</dd>
        </>
      )}
      <dt>Triage (L1)</dt>
      <dd>
        {t.model
          ? t.errorClass
            ? `unavailable (${t.errorClass})`
            : `${humanise(t.family)} ${pct(t.confidences?.family)} · problem ${t.problemVisible ? 'yes' : 'no'} ${pct(t.confidences?.problem_visible)}${t.calibrated ? '' : ' · self-reported'} · ${t.model}`
          : '—'}
      </dd>
      <dt>Judgement (L2)</dt>
      <dd>
        {n.generated.model
          ? n.generated.errorClass
            ? `failed (${n.generated.errorClass})`
            : `${humanise(n.generated.category)} · confidence ${n.generated.confidence ?? '—'} · ${n.generated.model}`
          : '—'}
      </dd>
      {n.agreement && (
        <>
          <dt>Agreement (L3)</dt>
          <dd>{n.agreement.replace('_', ' ')}</dd>
        </>
      )}
      {n.generated.observation && (
        <>
          <dt>Observation</dt>
          <dd>{n.generated.observation}</dd>
        </>
      )}
      {n.qualityFlags.length > 0 && (
        <>
          <dt>Quality</dt>
          <dd>{n.qualityFlags.join(', ')}</dd>
        </>
      )}
      {n.duplicateOf && (
        <>
          <dt>Possible duplicate</dt>
          <dd>
            <Link href={`/owner/review/${n.duplicateOf}`}>of an earlier City Note</Link>
          </dd>
        </>
      )}
    </dl>
  );
}

function SelectField(props: {
  name: string;
  label: string;
  options: readonly string[];
  override: string | null;
  generated: string | null;
}) {
  return (
    <div className={s.field}>
      <label htmlFor={props.name}>{props.label}</label>
      <select
        id={props.name}
        name={props.name}
        className={s.select}
        defaultValue={props.override ?? ''}
      >
        <option value="">Generated: {humanise(props.generated)}</option>
        {props.options.map((o) => (
          <option key={o} value={o}>
            {humanise(o)}
          </option>
        ))}
      </select>
    </div>
  );
}

function TextField(props: {
  name: string;
  label: string;
  max: number;
  override: string | null;
  generated: string | null;
}) {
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
        Generated: {props.generated ?? '—'} {props.override ? '(overridden)' : ''}
      </span>
    </div>
  );
}

async function Detail({ params, searchParams }: PageProps<'/owner/review/[id]'>) {
  await requireOwnerPage();
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const n = await getReviewNote(database().db, id);
  if (!n) notFound();
  const o = n.override;
  const g = n.generated;
  const done = typeof sp.done === 'string' ? DONE[sp.done] : undefined;
  const error = typeof sp.error === 'string' ? ERRORS[sp.error] : undefined;

  return (
    <div className="flow">
      <Link className={s.back} href="/owner/review">
        ← Review queue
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
      <img
        className={s.photo}
        src={`/img/${n.id}/800.webp`}
        alt={g.observation ?? 'City Note photo'}
      />
      {(n.triage.facesVisible || n.triage.platesVisible) && (
        <p className={s.warning}>
          {[n.triage.facesVisible && 'A face', n.triage.platesVisible && 'A number plate']
            .filter(Boolean)
            .join(' and ')}{' '}
          may be recognisable in this photo.
        </p>
      )}
      <Facts n={n} />

      <div className={s.actions}>
        {n.status !== 'published' && (
          <form action={publish.bind(null, n.id)}>
            <button className={`${s.button} ${s.primary}`}>Publish</button>
          </form>
        )}
        <form action={hide.bind(null, n.id, !n.hiddenAt)}>
          <button className={s.button}>{n.hiddenAt ? 'Unhide' : 'Hide'}</button>
        </form>
        <form action={retry.bind(null, n.id)}>
          <button className={s.button}>Retry analysis</button>
        </form>
      </div>

      <form className={s.form} action={saveOverrides.bind(null, n.id)} aria-label="Overrides">
        <h2>Overrides</h2>
        <SelectField
          name="category"
          label="Category"
          options={CATEGORIES.map((c) => c.id)}
          override={o.category}
          generated={g.category}
        />
        <div className={s.grid2}>
          <SelectField
            name="severity"
            label="Severity"
            options={SEVERITIES}
            override={o.severity}
            generated={g.severity}
          />
          <SelectField
            name="ridiculousness"
            label="Ridiculousness"
            options={RIDICULOUSNESS}
            override={o.ridiculousness}
            generated={g.ridiculousness}
          />
        </div>
        <div className={s.grid2}>
          <TextField
            name="captionEl"
            label="Caption (Ελληνικά)"
            max={CAPTION_MAX_CHARS}
            override={o.captionEl}
            generated={g.captionEl}
          />
          <TextField
            name="captionEn"
            label="Caption (English)"
            max={CAPTION_MAX_CHARS}
            override={o.captionEn}
            generated={g.captionEn}
          />
          <TextField
            name="jokeEl"
            label="Joke (Ελληνικά)"
            max={JOKE_MAX_CHARS}
            override={o.jokeEl}
            generated={g.jokeEl}
          />
          <TextField
            name="jokeEn"
            label="Joke (English)"
            max={JOKE_MAX_CHARS}
            override={o.jokeEn}
            generated={g.jokeEn}
          />
        </div>
        <fieldset className={s.attributes}>
          <legend className={s.legend}>Attributes</legend>
          {ATTRIBUTES.map((a) => {
            const generated = n.triage.attributes?.[a.id] ?? '—';
            const current = o.attributes?.[a.id] ?? 'generated';
            return (
              <div key={a.id} className={s.attrRow} role="radiogroup" aria-label={a.en}>
                <span>{a.en}</span>
                <span className={s.segmented}>
                  {(['generated', 'yes', 'no', 'unsure'] as const).map((v) => (
                    <label key={v}>
                      <input
                        type="radio"
                        name={`attr:${a.id}`}
                        value={v}
                        defaultChecked={current === v}
                      />
                      <span>{v === 'generated' ? `Auto (${generated})` : v}</span>
                    </label>
                  ))}
                </span>
              </div>
            );
          })}
        </fieldset>
        <div className={s.actions}>
          <button className={`${s.button} ${s.primary}`}>Save overrides</button>
        </div>
        {n.status === 'needs-review' && (
          <p className={s.generated}>
            Choosing a Category here publishes the City Note when you save.
          </p>
        )}
      </form>
    </div>
  );
}

export default function ReviewDetailPage(props: PageProps<'/owner/review/[id]'>) {
  return (
    <main className={`u-container ${s.page}`}>
      <Suspense fallback={null}>
        <Detail {...props} />
      </Suspense>
    </main>
  );
}

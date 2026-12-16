'use server';
// @feature City Note Analysis (city-note-analysis)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// @feature Platform Infrastructure (platform-infrastructure)
// Owner review actions. Each checks the Owner session, changes Postgres, then drops cached public
// data for the list and the City Note so public views update within the one-minute bound. Each is
// bound to the page's locale, and ends back on the page in that locale.
import { revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { blurPhoto } from '@city-notes/core/blur-photo';
import { applyOverrides, publishNote, setHidden } from '@city-notes/core/owner-review';
import { retryAnalysis } from '@city-notes/core/pipeline/retry';
import { replacePhoto } from '@city-notes/core/replace-photo';
import { ATTRIBUTE_IDS } from '@city-notes/core/taxonomy';
import { purgeNoteImages } from '@/lib/cdn-purge';
import { city } from '@/lib/city';
import { database } from '@/lib/db';
import { toLocale } from '@/lib/i18n/locales';
import { requireOwner } from '@/lib/owner';
import { analysisQueue } from '@/lib/queue';
import { storage } from '@/lib/storage';

function refreshPublic(id: string) {
  for (const tag of ['city-notes', `city-note-${id}`]) revalidateTag(tag, { expire: 0 });
}

function back(lang: string, id: string, query: string): never {
  redirect(`/${toLocale(lang)}/owner/review/${id}?${query}`);
}

const field = (form: FormData, name: string) => {
  const v = form.get(name);
  return typeof v === 'string' ? v : undefined;
};

export async function saveOverrides(lang: string, id: string, form: FormData) {
  await requireOwner();
  const attributes: Record<string, string> = {};
  for (const a of ATTRIBUTE_IDS) {
    const v = field(form, `attr:${a}`);
    // "generated" means keep the Triage answer, i.e. no Override for this Attribute.
    if (v && v !== 'generated') attributes[a] = v;
  }
  const perLanguage = (name: string) =>
    Object.fromEntries(city.languages.map((l) => [l, field(form, `${name}.${l}`) ?? null]));
  const res = await applyOverrides(database().db, city.languages, id, {
    category: field(form, 'category'),
    severity: field(form, 'severity'),
    ridiculousness: field(form, 'ridiculousness'),
    caption: perLanguage('caption'),
    attributes,
  });
  if (!res.ok) back(lang, id, `error=${res.error}`);
  refreshPublic(id);
  back(lang, id, `done=${res.published ? 'published' : 'saved'}`);
}

export async function publish(lang: string, id: string) {
  await requireOwner();
  const res = await publishNote(database().db, city.languages, id);
  if (!res.ok) back(lang, id, `error=${res.error}`);
  refreshPublic(id);
  back(lang, id, `done=published`);
}

export async function hide(lang: string, id: string, hidden: boolean) {
  await requireOwner();
  const res = await setHidden(database().db, id, hidden);
  if (!res.ok) back(lang, id, `error=${res.error}`);
  refreshPublic(id);
  // The image route now refuses this City Note; take its cached photos off the edge too.
  if (hidden) purgeNoteImages(id);
  back(lang, id, `done=${hidden ? 'hidden' : 'unhidden'}`);
}

export async function retry(lang: string, id: string) {
  await requireOwner();
  const res = await retryAnalysis(database().db, analysisQueue(), id);
  if (!res.found) back(lang, id, `error=not-found`);
  refreshPublic(id);
  back(lang, id, `done=retrying`);
}

/** Replace the photo and analyse again (paid calls, under the daily L2 cap). */
export async function changePhoto(lang: string, id: string, form: FormData) {
  await requireOwner();
  const file = form.get('photo');
  const photo = file instanceof File ? file : null;
  const res = await replacePhoto(database().db, storage(), analysisQueue(), id, photo);
  if (!res.ok) back(lang, id, `error=${res.error === 'not-found' ? 'not-found' : 'photo'}`);
  refreshPublic(id);
  purgeNoteImages(id);
  back(lang, id, 'done=photo');
}

/**
 * Blur the marked rectangles (fractions of the photo, as JSON in `rects`) into every copy of the
 * photo (ADR 0033). No model call; the photo version changes and the edge copies are purged.
 */
export async function blur(lang: string, id: string, form: FormData) {
  await requireOwner();
  let rects: unknown;
  try {
    rects = JSON.parse(field(form, 'rects') ?? '');
  } catch {
    back(lang, id, 'error=blur');
  }
  const res = await blurPhoto(database().db, storage(), id, rects);
  if (!res.ok) back(lang, id, `error=${res.error === 'not-found' ? 'not-found' : 'blur'}`);
  refreshPublic(id);
  purgeNoteImages(id);
  back(lang, id, 'done=blurred');
}

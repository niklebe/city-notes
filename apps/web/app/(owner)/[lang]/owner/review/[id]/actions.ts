'use server';
// @feature City Note Analysis (city-note-analysis)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// Owner review actions. Each checks the Owner session, changes Postgres, then drops cached public
// data for the list and the City Note so public views update within the one-minute bound. Each is
// bound to the page's locale, and ends back on the page in that locale.
import { revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { applyOverrides, publishNote, setHidden } from '@city-notes/core/owner-review';
import { retryAnalysis } from '@city-notes/core/pipeline/retry';
import { ATTRIBUTE_IDS } from '@city-notes/core/taxonomy';
import { city } from '@/lib/city';
import { database } from '@/lib/db';
import { toLocale } from '@/lib/i18n/locales';
import { requireOwner } from '@/lib/owner';
import { analysisQueue } from '@/lib/queue';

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
    joke: perLanguage('joke'),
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
  back(lang, id, `done=${hidden ? 'hidden' : 'unhidden'}`);
}

export async function retry(lang: string, id: string) {
  await requireOwner();
  const res = await retryAnalysis(database().db, analysisQueue(), id);
  if (!res.found) back(lang, id, `error=not-found`);
  refreshPublic(id);
  back(lang, id, `done=retrying`);
}

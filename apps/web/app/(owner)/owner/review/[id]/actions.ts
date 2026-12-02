'use server';
// @feature City Note Analysis (city-note-analysis)
// Owner review actions. Each checks the Owner session, changes Postgres, then drops cached public
// data for the list and the City Note so public views update within the one-minute bound.
import { revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { applyOverrides, publishNote, setHidden } from '@ra/core/owner-review';
import { retryAnalysis } from '@ra/core/pipeline/retry';
import { ATTRIBUTE_IDS } from '@ra/core/taxonomy';
import { database } from '@/lib/db';
import { requireOwner } from '@/lib/owner';
import { analysisQueue } from '@/lib/queue';

function refreshPublic(id: string) {
  for (const tag of ['city-notes', `city-note-${id}`]) revalidateTag(tag, { expire: 0 });
}

const field = (form: FormData, name: string) => {
  const v = form.get(name);
  return typeof v === 'string' ? v : undefined;
};

export async function saveOverrides(id: string, form: FormData) {
  await requireOwner();
  const attributes: Record<string, string> = {};
  for (const a of ATTRIBUTE_IDS) {
    const v = field(form, `attr:${a}`);
    // "generated" means keep the Triage answer, i.e. no Override for this Attribute.
    if (v && v !== 'generated') attributes[a] = v;
  }
  const res = await applyOverrides(database().db, id, {
    category: field(form, 'category'),
    severity: field(form, 'severity'),
    ridiculousness: field(form, 'ridiculousness'),
    captionEl: field(form, 'captionEl'),
    captionEn: field(form, 'captionEn'),
    jokeEl: field(form, 'jokeEl'),
    jokeEn: field(form, 'jokeEn'),
    attributes,
  });
  if (!res.ok) redirect(`/owner/review/${id}?error=${res.error}`);
  refreshPublic(id);
  redirect(`/owner/review/${id}?done=${res.published ? 'published' : 'saved'}`);
}

export async function publish(id: string) {
  await requireOwner();
  const res = await publishNote(database().db, id);
  if (!res.ok) redirect(`/owner/review/${id}?error=${res.error}`);
  refreshPublic(id);
  redirect(`/owner/review/${id}?done=published`);
}

export async function hide(id: string, hidden: boolean) {
  await requireOwner();
  const res = await setHidden(database().db, id, hidden);
  if (!res.ok) redirect(`/owner/review/${id}?error=${res.error}`);
  refreshPublic(id);
  redirect(`/owner/review/${id}?done=${hidden ? 'hidden' : 'unhidden'}`);
}

export async function retry(id: string) {
  await requireOwner();
  const res = await retryAnalysis(database().db, analysisQueue(), id);
  if (!res.found) redirect(`/owner/review/${id}?error=not-found`);
  refreshPublic(id);
  redirect(`/owner/review/${id}?done=retrying`);
}

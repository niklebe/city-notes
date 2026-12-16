// @feature City Note Analysis (city-note-analysis)
// `settle` (L3): the agreement check. Publishes when L1's family fits L2's Category and L2 is
// not low-confidence, and neither layer saw a face or a number plate; otherwise records why and
// sends the City Note to the Owner's review queue.
import { eq } from 'drizzle-orm';
import { cityNote, judgement, triage } from '../db/schema';
import { familyAgrees } from '../taxonomy';
import { cacheTags, setStatus, type PipelineDeps, type StageResult } from './context';

export type Agreement = 'agree' | 'disagree' | 'not_checked';

export type ReviewReason =
  | 'invalid_output'
  | 'content_refused'
  | 'no_problem_visible'
  | 'unclassifiable'
  | 'remark_conflict'
  | 'not_checked'
  | 'layer_disagreement'
  | 'low_confidence'
  | 'faces_or_plates';

export type SettleInput = {
  triage: Pick<
    typeof triage.$inferSelect,
    'family' | 'errorClass' | 'facesVisible' | 'platesVisible'
  > | null;
  judgement: Pick<
    typeof judgement.$inferSelect,
    | 'category'
    | 'confidence'
    | 'remarkConflict'
    | 'unclassifiableReason'
    | 'errorClass'
    | 'facesVisible'
    | 'platesVisible'
  >;
};

export type SettleDecision = {
  status: 'published' | 'needs-review';
  reason: ReviewReason | null;
  agreement: Agreement;
};

export function decideSettle({ triage: t, judgement: j }: SettleInput): SettleDecision {
  const agreement: Agreement =
    !t || t.errorClass || !t.family || !j.category
      ? 'not_checked'
      : familyAgrees(j.category, t.family)
        ? 'agree'
        : 'disagree';
  const review = (reason: ReviewReason): SettleDecision => ({
    status: 'needs-review',
    reason,
    agreement,
  });

  if (j.errorClass)
    return review(j.errorClass === 'content' ? 'content_refused' : 'invalid_output');
  if (j.category === 'unclassifiable')
    return review(
      j.unclassifiableReason === 'no_problem_visible' ? 'no_problem_visible' : 'unclassifiable',
    );
  if (j.remarkConflict) return review('remark_conflict');
  if (agreement === 'not_checked') return review('not_checked');
  if (agreement === 'disagree') return review('layer_disagreement');
  if (j.confidence === 'low') return review('low_confidence');
  // Last, so a more specific reason wins; the review item shows the face/plate warning anyway.
  if (t?.facesVisible || t?.platesVisible || j.facesVisible || j.platesVisible)
    return review('faces_or_plates');
  return { status: 'published', reason: null, agreement };
}

export async function settle(deps: PipelineDeps, noteId: string): Promise<StageResult> {
  const { db } = deps;
  const [note] = await db.select().from(cityNote).where(eq(cityNote.id, noteId));
  if (!note?.currentJudgementId) return { next: null };
  const [j] = await db.select().from(judgement).where(eq(judgement.id, note.currentJudgementId));
  const [t] = note.currentTriageId
    ? await db.select().from(triage).where(eq(triage.id, note.currentTriageId))
    : [null];
  const d = decideSettle({ triage: t ?? null, judgement: j! });
  await setStatus(db, noteId, d.status, { reviewReason: d.reason, agreement: d.agreement });
  await deps.revalidate(cacheTags(noteId));
  return { next: null };
}

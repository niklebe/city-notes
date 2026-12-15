// @feature Analysis Evaluation (analysis-evaluation)
// The labels file of an Evaluation Set (`labels.yaml`): one Evaluation Case per entry, validated
// against the current Taxonomy. A re-export adds new Cases and never touches existing entries.
import { isSeq, parseDocument } from 'yaml';
import { z } from 'zod';
import { ATTRIBUTE_IDS, ATTRIBUTE_VALUES, CATEGORY_IDS } from '../taxonomy';

const attributesSchema = z.partialRecord(z.enum(ATTRIBUTE_IDS), z.enum(ATTRIBUTE_VALUES));

export const evalCaseSchema = z.strictObject({
  /** The City Note id, or a slug for a photo added by hand. */
  id: z.string().min(1),
  source: z.enum(['city-note', 'hand']),
  /** Path relative to the Evaluation Set folder. */
  photo: z.string().min(1),
  remark: z.string().optional(),
  category: z.enum(CATEGORY_IDS),
  /** Expected values; an Attribute left out is not scored. */
  attributes: attributesSchema.default({}),
  /** True when the Owner has confirmed the expected values (an Override, or a hand-added Case). */
  checked: z.boolean().default(true),
  /** The generated Category and Attributes at export time, for the drift figures. */
  stored: z
    .strictObject({ category: z.enum(CATEGORY_IDS), attributes: attributesSchema })
    .optional(),
});
export type EvalCase = z.output<typeof evalCaseSchema>;
export type ExpectedAttributes = z.output<typeof attributesSchema>;

export class LabelsError extends Error {
  override name = 'LabelsError';
}

/** Parses `labels.yaml`. An invalid entry stops with its id, e.g. a Category from an older Taxonomy. */
export function parseLabels(text: string): EvalCase[] {
  const doc = parseDocument(text);
  if (doc.errors.length)
    throw new LabelsError(`labels.yaml is not valid YAML: ${doc.errors[0]!.message}`);
  const raw = (doc.toJS() ?? {}) as { cases?: unknown };
  if (raw.cases === undefined) return [];
  if (!Array.isArray(raw.cases)) throw new LabelsError('labels.yaml: "cases" must be a list');
  const seen = new Set<string>();
  return raw.cases.map((entry, i) => {
    const id = (entry as { id?: unknown } | null)?.id;
    const name = typeof id === 'string' ? id : `#${i + 1}`;
    const parsed = evalCaseSchema.safeParse(entry);
    if (!parsed.success) {
      const issue = parsed.error.issues[0]!;
      throw new LabelsError(
        `labels.yaml, case "${name}": ${issue.path.join('.')} ${issue.message}`,
      );
    }
    if (seen.has(parsed.data.id)) throw new LabelsError(`labels.yaml: duplicate case "${name}"`);
    seen.add(parsed.data.id);
    return parsed.data;
  });
}

/**
 * Adds the incoming Cases whose id is not in the file yet. The existing text, with the Owner's
 * edits and comments, is kept as it is; new entries are appended.
 */
export function mergeLabels(text: string, incoming: EvalCase[]): { text: string; added: string[] } {
  const existing = new Set(parseLabels(text).map((c) => c.id));
  const fresh = incoming.filter((c) => !existing.has(c.id));
  const doc = parseDocument(text.trim() ? text : 'cases: []\n');
  if (!doc.has('cases') || doc.get('cases') === null) doc.set('cases', doc.createNode([]));
  const seq = doc.get('cases');
  if (isSeq(seq)) seq.flow = false; // an empty `[]` would make every entry flow style
  for (const c of fresh) doc.addIn(['cases'], doc.createNode(c));
  return { text: String(doc), added: fresh.map((c) => c.id) };
}

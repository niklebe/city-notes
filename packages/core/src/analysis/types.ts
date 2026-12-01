// @feature City Note Analysis (city-note-analysis)
// Provider-agnostic contracts for the model-backed layers (design.md D7, ADR 0005). Swapping a
// model is configuration: anything implementing TriageModel / JudgeModel can serve L1 / L2.
import { z } from 'zod';
import {
  ATTRIBUTE_IDS,
  ATTRIBUTE_VALUES,
  CATEGORY_IDS,
  FAMILIES,
  RIDICULOUSNESS,
  SEVERITIES,
  type AttributeId,
  type AttributeValue,
  type Family,
} from '../taxonomy';

/** How a failure should be handled (design.md D6). */
export type ModelErrorKind =
  | 'transient' // network, 5xx, overloaded: retry with backoff, then `failed`
  | 'rate-limit' // 429: retry later, stays `analysing`
  | 'content' // refusal or rejected input: one retry, then `needs-review`
  | 'invalid-output' // schema validation failed: one retry, then `needs-review` (invalid_output)
  | 'auth'; // bad key: configuration problem, never fixed by retrying

export class ModelError extends Error {
  override name = 'ModelError';
  constructor(
    public kind: ModelErrorKind,
    message: string,
    public extra: { retryAfterMs?: number; status?: number; raw?: unknown } = {},
  ) {
    super(message);
  }
}

export type Usage = { inputTokens: number; outputTokens: number; credits?: number };

export type ModelImage = { jpeg: Buffer };

// ---- L1 Triage -------------------------------------------------------------------------------

export type TriageResult = {
  model: string;
  /** False when confidences are self-reported (LLM fallback) rather than model probabilities. */
  calibrated: boolean;
  problemVisible: boolean;
  family: Family;
  attributes: Record<AttributeId, AttributeValue>;
  facesVisible: boolean;
  platesVisible: boolean;
  /** 0..1 per answer: problem_visible, family, faces, plates, attr:<id>. */
  confidences: Record<string, number>;
  raw: unknown;
  usage: Usage;
  costUsd: number;
};

export interface TriageModel {
  readonly id: string;
  triage(input: ModelImage): Promise<TriageResult>;
}

// ---- L2 Judgement ----------------------------------------------------------------------------

export const CAPTION_MAX_CHARS = 120;
export const JOKE_MAX_CHARS = 220;

/** L2 output, field order as in design.md D7. Re-validated in app code after the model call. */
export const judgementOutputSchema = z.object({
  observation: z
    .string()
    .min(1)
    .max(600)
    .describe('Private, factual description of what the photo shows.'),
  category: z.enum(CATEGORY_IDS),
  severity: z.enum(SEVERITIES).nullable().describe('null only for unclassifiable'),
  ridiculousness: z.enum(RIDICULOUSNESS).nullable().describe('null only for unclassifiable'),
  caption_el: z.string().min(1).max(CAPTION_MAX_CHARS),
  caption_en: z.string().min(1).max(CAPTION_MAX_CHARS),
  joke_el: z.string().min(1).max(JOKE_MAX_CHARS),
  joke_en: z.string().min(1).max(JOKE_MAX_CHARS),
  confidence: z.enum(['low', 'medium', 'high']),
  remark_conflict: z.boolean().describe('true if the Owner Remark contradicts the photo'),
  unclassifiable_reason: z.string().nullable().describe('set only when category is unclassifiable'),
});
export type JudgementOutput = z.infer<typeof judgementOutputSchema>;

/** Rules the schema alone cannot express. Returns the reason text, or null when valid. */
export function judgementRuleViolation(o: JudgementOutput): string | null {
  const unclassifiable = o.category === 'unclassifiable';
  if (unclassifiable && (o.severity || o.ridiculousness))
    return 'unclassifiable must have no severity/ridiculousness';
  if (!unclassifiable && (!o.severity || !o.ridiculousness))
    return 'severity and ridiculousness are required';
  if (unclassifiable && !o.unclassifiable_reason) return 'unclassifiable needs a reason';
  return null;
}

export type JudgeInput = ModelImage & {
  remark?: string;
  neighbourhood?: { el: string; en: string };
  street?: string;
};

export type JudgementResult = {
  model: string;
  output: JudgementOutput;
  raw: unknown;
  usage: Usage;
  costUsd: number;
};

export interface JudgeModel {
  readonly id: string;
  judge(input: JudgeInput): Promise<JudgementResult>;
}

export const triageOutputSchemaForLlm = z.object({
  problem_visible: z.boolean(),
  family: z.enum(FAMILIES),
  attributes: z.object(
    Object.fromEntries(ATTRIBUTE_IDS.map((id) => [id, z.enum(ATTRIBUTE_VALUES)])) as Record<
      AttributeId,
      z.ZodEnum<{ yes: 'yes'; no: 'no'; unsure: 'unsure' }>
    >,
  ),
  faces_visible: z.boolean(),
  plates_visible: z.boolean(),
  confidence: z.enum(['low', 'medium', 'high']),
});

// @feature City Note Analysis (city-note-analysis)
// L1 Triage on Jev (TypeSafe System One), through the thejevai.com gateway or TypeSafe directly.
// One request: the photo as an image asset (opt-in header) plus typed questions. Jev's answer
// probabilities become the confidences. See docs/vendor/jev/thejevai-gateway-notes.md.
import sharp from 'sharp';
import {
  ATTRIBUTES,
  FAMILIES,
  FAMILY_DESCRIPTIONS,
  type AttributeId,
  type AttributeValue,
  type Family,
} from '../taxonomy';
import { ModelError, type ModelImage, type TriageModel, type TriageResult } from './types';

export const ATTRIBUTE_YES = 0.7;
export const ATTRIBUTE_NO = 0.3;

/** USD per credit on thejevai.com ($10 = 100,000 credits); TypeSafe direct bills per token. */
const GATEWAY_USD_PER_CREDIT = 0.0001;
const TYPESAFE_USD_PER_INPUT_TOKEN = 0.042 / 1_000_000;

const PHOTO = 'city-note-photo';

export function buildJevQuestions() {
  const q: Record<string, unknown> = {
    problem_visible: {
      type: 'noul',
      instructions:
        'Does the photo show a problem with public street infrastructure (road, sidewalk, waste, parking, lighting, drainage, works, accessibility or street design)?',
    },
    family: {
      type: 'choice',
      instructions: 'Which kind of street infrastructure problem does the photo mainly show?',
      criteria: Object.fromEntries(FAMILIES.map((f) => [f, FAMILY_DESCRIPTIONS[f]])),
    },
    faces_visible: {
      type: 'noul',
      instructions: "Is any person's face clearly recognisable in the photo?",
    },
    plates_visible: {
      type: 'noul',
      instructions: 'Is any vehicle number plate legible in the photo?',
    },
  };
  for (const a of ATTRIBUTES) q[`attr_${a.id}`] = { type: 'noul', instructions: a.question };
  return q;
}

export function buildJevRequest(
  model: string,
  image: ModelImage,
  questions: Record<string, unknown> = buildJevQuestions(),
) {
  return {
    model,
    state: { photo: PHOTO },
    assets: {
      [PHOTO]: { type: 'image', format: 'jpg', data_base64: image.jpeg.toString('base64') },
    },
    questions,
  };
}

/** Split questions into batches the endpoint accepts (the gateway takes at most 8). */
export function batchQuestions(
  questions: Record<string, unknown>,
  max: number,
): Record<string, unknown>[] {
  const entries = Object.entries(questions);
  const out: Record<string, unknown>[] = [];
  for (let i = 0; i < entries.length; i += max)
    out.push(Object.fromEntries(entries.slice(i, i + max)));
  return out;
}

/** TypeSafe accepts 280..1568 px per side. */
export const JEV_MIN_SIDE = 280;
export const JEV_MAX_SIDE = 1568;

/**
 * Fit the photo to the endpoint: within 1568 px, and, when the request body is capped (the
 * gateway rejects bodies over ~32 KB), shrink to a 300 px (then 280 px) short side and lower JPEG
 * quality until the base64 image fits the budget.
 */
export async function prepareJevImage(jpeg: Buffer, maxImageBase64Bytes: number): Promise<Buffer> {
  const meta = await sharp(jpeg).metadata();
  const w = meta.width ?? JEV_MAX_SIDE;
  const h = meta.height ?? JEV_MAX_SIDE;
  const fits = (b: Buffer) => Math.ceil(b.length / 3) * 4 <= maxImageBase64Bytes;
  if (Math.max(w, h) <= JEV_MAX_SIDE && Math.min(w, h) >= JEV_MIN_SIDE && fits(jpeg)) return jpeg;
  // Capped bodies: try a 300 px, then the minimum 280 px short side, lowering JPEG quality.
  // Detailed textures (gravel, foliage) can need quality well below 30 to fit.
  const shorts = maxImageBase64Bytes < 200_000 ? [300, JEV_MIN_SIDE] : [JEV_MAX_SIDE];
  for (const short of shorts) {
    const scale = Math.min(short / Math.min(w, h), JEV_MAX_SIDE / Math.max(w, h), 1);
    const width = Math.max(JEV_MIN_SIDE, Math.round(w * scale));
    const height = Math.max(JEV_MIN_SIDE, Math.round(h * scale));
    for (const quality of [80, 70, 60, 50, 40, 30, 22, 15]) {
      const out = await sharp(jpeg)
        .resize(width, height, { fit: 'fill' })
        .jpeg({ quality, mozjpeg: true })
        .toBuffer();
      if (fits(out)) return out;
    }
  }
  throw new ModelError('content', 'photo cannot be shrunk to fit the Jev request limit');
}

type Answer = {
  type: string;
  noul?: number;
  choice?: string;
  confidence?: number;
  probabilities?: Record<string, number>;
};
type Normalised = {
  answers: Record<string, Answer>;
  usage: { input_tokens: number; output_tokens: number };
  credits?: number;
};

/** Gateway: {code, data: {result: {answers, usage}, creditsUsed}}. TypeSafe: {answers, usage}. */
export function normaliseJevResponse(body: unknown): Normalised {
  const g = body as { data?: { result?: Normalised; creditsUsed?: number } } | null;
  if (g?.data?.result?.answers) {
    return {
      answers: g.data.result.answers,
      usage: g.data.result.usage,
      credits: g.data.creditsUsed,
    };
  }
  const d = body as Partial<Normalised> | null;
  if (d?.answers) {
    return { answers: d.answers, usage: d.usage ?? { input_tokens: 0, output_tokens: 0 } };
  }
  throw new ModelError('invalid-output', 'unrecognised Jev response shape', { raw: body });
}

const toAttribute = (p: number): AttributeValue =>
  p >= ATTRIBUTE_YES ? 'yes' : p <= ATTRIBUTE_NO ? 'no' : 'unsure';
const certainty = (p: number) => Math.max(p, 1 - p);

export function parseJevAnswers(
  n: Normalised,
  model: string,
  gateway: boolean,
): Omit<TriageResult, 'raw'> {
  const a = n.answers;
  const noul = (k: string) => {
    const v = a[k]?.noul;
    if (typeof v !== 'number') throw new ModelError('invalid-output', `missing noul answer ${k}`);
    return v;
  };
  const fam = a.family;
  if (!fam?.choice || !(FAMILIES as readonly string[]).includes(fam.choice)) {
    throw new ModelError('invalid-output', `bad family answer ${JSON.stringify(fam)}`);
  }
  const pProblem = noul('problem_visible');
  const pFaces = noul('faces_visible');
  const pPlates = noul('plates_visible');
  const attributes = {} as Record<AttributeId, AttributeValue>;
  const confidences: Record<string, number> = {
    problem_visible: certainty(pProblem),
    family: fam.confidence ?? fam.probabilities?.[fam.choice] ?? 0,
    faces: certainty(pFaces),
    plates: certainty(pPlates),
  };
  for (const at of ATTRIBUTES) {
    const p = noul(`attr_${at.id}`);
    attributes[at.id] = toAttribute(p);
    confidences[`attr:${at.id}`] = certainty(p);
  }
  const usage = {
    inputTokens: n.usage?.input_tokens ?? 0,
    outputTokens: n.usage?.output_tokens ?? 0,
    credits: n.credits,
  };
  return {
    model,
    calibrated: true,
    problemVisible: pProblem >= 0.5,
    family: fam.choice as Family,
    attributes,
    facesVisible: pFaces >= 0.5,
    platesVisible: pPlates >= 0.5,
    confidences,
    usage,
    costUsd: gateway
      ? (n.credits ?? 0) * GATEWAY_USD_PER_CREDIT
      : usage.inputTokens * TYPESAFE_USD_PER_INPUT_TOKEN,
  };
}

function classifyHttp(status: number, body: string): ModelError {
  if (status === 429 || status === 529)
    return new ModelError('rate-limit', `Jev ${status}`, { status, raw: body });
  if (status === 401 || status === 403)
    return new ModelError('auth', `Jev ${status}`, { status, raw: body });
  if (status === 400 || status === 422)
    return new ModelError('content', `Jev rejected the request (${status})`, { status, raw: body });
  return new ModelError('transient', `Jev ${status}`, { status, raw: body });
}

export function createJevTriage(opts: {
  endpoint: string;
  apiKey: string;
  model: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  /** Defaults: gateway 8 questions / ~22 KB of base64 image; TypeSafe direct unlimited / 24 MB. */
  maxQuestionsPerRequest?: number;
  maxImageBase64Bytes?: number;
}): TriageModel {
  const f = opts.fetchImpl ?? fetch;
  const gateway = !new URL(opts.endpoint).hostname.endsWith('typesafe.ai');
  const maxQuestions = opts.maxQuestionsPerRequest ?? (gateway ? 8 : 64);
  const maxImage = opts.maxImageBase64Bytes ?? (gateway ? 22_000 : 24_000_000);

  async function call(body: unknown): Promise<unknown> {
    let res: Response;
    try {
      res = await f(opts.endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${opts.apiKey}`,
          'Content-Type': 'application/json',
          'TypeSafe-Danger-Zone-Images': 'true',
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(opts.timeoutMs ?? 30_000),
      });
    } catch (err) {
      throw new ModelError('transient', `Jev request failed: ${(err as Error).message}`);
    }
    const text = await res.text();
    if (!res.ok) throw classifyHttp(res.status, text);
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new ModelError('invalid-output', 'Jev returned non-JSON', { raw: text });
    }
    const code = (parsed as { code?: number }).code;
    if (typeof code === 'number' && code !== 0)
      throw new ModelError('transient', `Jev code ${code}`, { raw: parsed });
    return parsed;
  }

  return {
    id: opts.model,
    async triage(image) {
      const jpeg = await prepareJevImage(image.jpeg, maxImage);
      const batches = batchQuestions(buildJevQuestions(), maxQuestions);
      const bodies = await Promise.all(
        batches.map((q) => call(buildJevRequest(opts.model, { jpeg }, q))),
      );
      const parts = bodies.map(normaliseJevResponse);
      const merged: Normalised = {
        answers: Object.assign({}, ...parts.map((p) => p.answers)),
        usage: {
          input_tokens: parts.reduce((n, p) => n + (p.usage?.input_tokens ?? 0), 0),
          output_tokens: parts.reduce((n, p) => n + (p.usage?.output_tokens ?? 0), 0),
        },
        credits: parts.some((p) => p.credits !== undefined)
          ? parts.reduce((n, p) => n + (p.credits ?? 0), 0)
          : undefined,
      };
      return {
        ...parseJevAnswers(merged, opts.model, gateway),
        raw: bodies.length === 1 ? bodies[0] : bodies,
      };
    },
  };
}

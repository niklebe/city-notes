// @feature City Note Analysis (city-note-analysis)
// @feature City Configuration (city-configuration)
// Contract tests: real responses recorded by scripts/record-fixtures.ts are replayed through the
// adapters, so parsing, cost and error classification are checked without network calls.
import {
  buildL1FallbackPrompt,
  buildL2SystemPrompt,
  l1FallbackPromptVersion,
  l2PromptVersion,
} from './prompts';
import { athens, fixtureCity } from '../testing/cities';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';
import { createAnthropicClient, createHaikuTriage, createSonnetJudge } from './anthropic';
import { triageWithFallback } from './fallback';
import { createJevTriage, prepareJevImage } from './jev';
import { judgementOutputSchema, ModelError } from './types';

const FIX = path.resolve(import.meta.dirname, '__fixtures__');
const recorded = (name: string) =>
  JSON.parse(readFileSync(path.join(FIX, `${name}.json`), 'utf8')) as {
    status: number;
    body: unknown;
  }[];

/** A fetch that answers with recorded responses, in order, and records what was sent. */
function replay(calls: { status: number; body: unknown }[]) {
  const sent: { url: string; body: unknown; headers: Headers }[] = [];
  let i = 0;
  const f = (async (input: string | URL | Request, init?: RequestInit) => {
    sent.push({
      url: String(input),
      body: JSON.parse(String(init?.body ?? 'null')),
      headers: new Headers(init?.headers),
    });
    const c = calls[Math.min(i++, calls.length - 1)]!;
    return new Response(JSON.stringify(c.body), {
      status: c.status,
      headers: { 'content-type': 'application/json', 'request-id': 'req_test' },
    });
  }) as typeof fetch;
  return { f, sent };
}

let jpeg: Buffer;
beforeAll(async () => {
  jpeg = await sharp({ create: { width: 1200, height: 900, channels: 3, background: '#777' } })
    .jpeg()
    .toBuffer();
});

const jev = (f: typeof fetch) =>
  createJevTriage({
    endpoint: 'https://thejevai.com/v1/systemone',
    apiKey: 'k',
    model: 'typesafe/jev-1.14',
    fetchImpl: f,
  });

describe('Jev L1 adapter (recorded)', () => {
  it.each([
    ['pothole', 'road-surface', true],
    ['garbage', 'waste', true],
    ['car-sidewalk', 'vehicles-parking', true],
    ['exarcheia-street', 'pavement-walkway', false],
  ])('%s -> family %s, problem visible %s', async (name, family, problem) => {
    const { f, sent } = replay(recorded(`${name}.jev`));
    const r = await jev(f).triage({ jpeg });
    expect(r.family).toBe(family);
    expect(r.problemVisible).toBe(problem);
    expect(r.calibrated).toBe(true);
    expect(Object.keys(r.attributes)).toHaveLength(9);
    expect(r.confidences.family).toBeGreaterThan(0);
    expect(r.costUsd).toBeCloseTo(0.0002, 6); // 2 credits: questions are split in two batches
    // the gateway gets at most 8 questions per request, an image asset and the opt-in header
    expect(sent).toHaveLength(2);
    for (const s of sent) {
      const b = s.body as {
        questions: object;
        assets: Record<string, { type: string; format: string }>;
      };
      expect(Object.keys(b.questions).length).toBeLessThanOrEqual(8);
      expect(Object.values(b.assets)[0]).toMatchObject({ type: 'image', format: 'jpg' });
      expect(JSON.stringify(b).length).toBeLessThan(32_000);
      expect(s.headers.get('TypeSafe-Danger-Zone-Images')).toBe('true');
    }
  });

  it('classifies HTTP errors', async () => {
    const err = async (status: number) =>
      jev(replay([{ status, body: { code: -1, message: 'x' } }]).f)
        .triage({ jpeg })
        .catch((e: ModelError) => e.kind);
    expect(await err(429)).toBe('rate-limit');
    expect(await err(529)).toBe('rate-limit');
    expect(await err(401)).toBe('auth');
    expect(await err(400)).toBe('content');
    expect(await err(502)).toBe('transient');
  });
});

describe('prepareJevImage', () => {
  it('fits even a wide, highly detailed photo into the gateway budget', async () => {
    // Worst case: random noise in a 1568x707 panorama (a gravel close-up failed at quality 30).
    const noise = await sharp(randomBytes(1568 * 707 * 3), {
      raw: { width: 1568, height: 707, channels: 3 },
    })
      .jpeg({ quality: 85 })
      .toBuffer();
    const out = await prepareJevImage(noise, 22_000);
    const m = await sharp(out).metadata();
    expect(Math.ceil(out.length / 3) * 4).toBeLessThanOrEqual(22_000);
    expect(Math.min(m.width!, m.height!)).toBeGreaterThanOrEqual(280);
  });
});

describe('Claude adapters (recorded)', () => {
  it('Haiku L1 fallback parses the recorded answer and marks it uncalibrated', async () => {
    const { f } = replay(recorded('garbage.haiku'));
    const r = await createHaikuTriage({
      client: createAnthropicClient('k', f),
      model: 'claude-haiku-5-5',
      city: athens(),
    }).triage({ jpeg });
    expect(r).toMatchObject({
      family: 'waste',
      problemVisible: true,
      calibrated: false,
      model: 'claude-haiku-5-5',
    });
    expect(r.costUsd).toBeGreaterThan(0);
  });

  it.each([
    ['pothole', 'pothole'],
    ['garbage', 'garbage-overflow'],
    ['car-sidewalk', 'bad-parking'],
  ])(
    'Sonnet L2 on %s returns Category %s with bilingual Caption and Joke',
    async (name, category) => {
      const { f, sent } = replay(recorded(`${name}.sonnet`));
      const r = await createSonnetJudge({
        client: createAnthropicClient('k', f),
        model: 'claude-sonnet-5-5',
        city: athens(),
      }).judge({ jpeg });
      expect(r.output.category).toBe(category);
      for (const text of [r.output.caption, r.output.joke])
        for (const language of ['el', 'en']) expect(text[language]!.length).toBeGreaterThan(5);
      expect(r.output.caption.el).toMatch(/[α-ωά-ώ]/);
      expect(r.costUsd).toBeGreaterThan(0.001);
      expect(r.costUsd).toBeLessThan(0.02);
      // the image comes first in the user message
      const msg = (sent[0]!.body as { messages: { content: { type: string }[] }[] }).messages[0]!;
      expect(msg.content[0]!.type).toBe('image');
    },
  );

  it('rejects output that breaks the Judgement rules as invalid-output', async () => {
    const rec = recorded('pothole.sonnet');
    const body = structuredClone(rec[0]!.body) as { content: { type: string; text?: string }[] };
    const text = body.content.find((c) => c.type === 'text')!;
    const o = JSON.parse(text.text!);
    text.text = JSON.stringify({ ...o, category: 'unclassifiable', unclassifiable_reason: null });
    const { f } = replay([{ status: 200, body }]);
    const e = await createSonnetJudge({
      client: createAnthropicClient('k', f),
      model: 'claude-sonnet-5-5',
      city: athens(),
    })
      .judge({ jpeg })
      .catch((err: ModelError) => err);
    expect(e).toBeInstanceOf(ModelError);
    expect((e as ModelError).kind).toBe('invalid-output');
  });

  it('classifies Claude API errors', async () => {
    const err = async (status: number, type: string) => {
      const { f } = replay([{ status, body: { type: 'error', error: { type, message: 'x' } } }]);
      return createSonnetJudge({
        client: createAnthropicClient('k', f),
        model: 'claude-sonnet-5-5',
        city: athens(),
      })
        .judge({ jpeg })
        .catch((e: ModelError) => e.kind);
    };
    expect(await err(429, 'rate_limit_error')).toBe('rate-limit');
    expect(await err(529, 'overloaded_error')).toBe('transient');
    expect(await err(401, 'authentication_error')).toBe('auth');
    expect(await err(400, 'invalid_request_error')).toBe('content');
  });
});

describe('L1 fallback', () => {
  it('uses Haiku when Jev fails, and records which model answered', async () => {
    const primary = jev(
      replay([{ status: 502, body: { code: -1, message: 'provider rejected' } }]).f,
    );
    const fallback = createHaikuTriage({
      client: createAnthropicClient('k', replay(recorded('pothole.haiku')).f),
      model: 'claude-haiku-5-5',
      city: athens(),
    });
    const out = await triageWithFallback(primary, fallback, { jpeg }, { backoffMs: 1 });
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.usedFallback).toBe(true);
      expect(out.result.model).toBe('claude-haiku-5-5');
      expect(out.primaryError?.kind).toBe('transient');
    }
  });

  it('reports not-checked when both fail', async () => {
    const primary = jev(replay([{ status: 502, body: {} }]).f);
    const fallback = createHaikuTriage({
      client: createAnthropicClient(
        'k',
        replay([
          { status: 500, body: { type: 'error', error: { type: 'api_error', message: 'x' } } },
        ]).f,
      ),
      model: 'claude-haiku-5-5',
      city: athens(),
    });
    const out = await triageWithFallback(primary, fallback, { jpeg }, { backoffMs: 1 });
    expect(out.ok).toBe(false);
  });
});

describe('prompts and Judgement schema of a City Entry', () => {
  it('renders the Athens L2 prompt, naming Athens and Attica', () => {
    const prompt = buildL2SystemPrompt(athens());
    expect(prompt).toContain('"Ridiculous Athens"');
    expect(prompt).toContain('problems in Athens and Attica.');
    expect(prompt).not.toMatch(/central Athens/i);
    expect(prompt).toMatchSnapshot();
    expect(buildL1FallbackPrompt(athens())).toMatchSnapshot();
  });

  it('asks a one-language city for that language only', () => {
    const prompt = buildL2SystemPrompt(fixtureCity());
    expect(prompt).toContain('Springfield, Illinois');
    expect(prompt).toContain('- caption.en:');
    expect(prompt).toContain('Write natively in English.');
    expect(prompt).not.toMatch(/Greek|caption\.el|Athens/);
  });

  it('records the city and a hash of the rendered prompt in the stored version', () => {
    expect(l2PromptVersion(athens())).toMatch(/^l2p2\+athens\.[0-9a-f]{8}$/);
    expect(l1FallbackPromptVersion(athens())).toMatch(/^l1p2\+athens\.[0-9a-f]{8}$/);
    const edited = { ...athens(), analysis: { areaName: 'Athens', jokeVoice: 'Wry.' } };
    expect(l2PromptVersion(edited)).not.toBe(l2PromptVersion(athens()));
  });

  const output = {
    observation: 'A pothole.',
    category: 'pothole',
    severity: 'hazard',
    ridiculousness: 'mild',
    caption: { el: 'Λακούβα.', en: 'Pothole.' },
    joke: { el: 'Αστείο.', en: 'Joke.' },
    confidence: 'high',
    remark_conflict: false,
    unclassifiable_reason: null,
  };

  it('rejects output missing a Site Language', () => {
    const schema = judgementOutputSchema(['el', 'en']);
    expect(schema.safeParse(output).success).toBe(true);
    expect(schema.safeParse({ ...output, joke: { en: 'Joke.' } }).success).toBe(false);
    expect(judgementOutputSchema(['el', 'en', 'fr']).safeParse(output).success).toBe(false);
  });
});

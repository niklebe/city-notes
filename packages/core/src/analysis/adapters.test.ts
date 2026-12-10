// @feature City Note Analysis (city-note-analysis)
// Contract tests: real responses recorded by scripts/record-fixtures.ts are replayed through the
// adapters, so parsing, cost and error classification are checked without network calls.

import { athens } from '../testing/cities';

import { readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';
import { createAnthropicClient, createHaikuTriage, createSonnetJudge } from './anthropic';
import { triageWithFallback } from './fallback';
import { createJevTriage } from './jev';
import { ModelError } from './types';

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
  it('reads the family and Attributes of a recorded answer', async () => {
    const { f, sent } = replay(recorded('pothole.jev'));
    const r = await jev(f).triage({ jpeg });
    expect(r.family).toBe('road-surface');
    expect(r.problemVisible).toBe(true);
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
});

describe('Claude adapters (recorded)', () => {
  it('returns the Category and a bilingual Caption from a recorded Sonnet answer', async () => {
    const { f, sent } = replay(recorded('pothole.sonnet'));
    const r = await createSonnetJudge({
      client: createAnthropicClient('k', f),
      model: 'claude-sonnet-5-5',
      city: athens(),
    }).judge({ jpeg });
    expect(r.output.category).toBe('pothole');
    for (const language of ['el', 'en'])
      expect(r.output.caption[language]!.length).toBeGreaterThan(5);
    expect(r.output.caption.el).toMatch(/[α-ωά-ώ]/);
    expect(r.costUsd).toBeGreaterThan(0.001);
    expect(r.costUsd).toBeLessThan(0.02);
    // the image comes first in the user message
    const msg = (sent[0]!.body as { messages: { content: { type: string }[] }[] }).messages[0]!;
    expect(msg.content[0]!.type).toBe('image');
  });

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
});

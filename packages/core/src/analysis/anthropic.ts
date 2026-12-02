// @feature City Note Analysis (city-note-analysis)
// @feature City Configuration (city-configuration)
// Claude adapters: L2 Judgement (claude-sonnet-5-5) and the L1 Triage fallback
// (claude-haiku-5-5), each one structured-output vision call, re-validated with Zod.
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import type { City } from '../city';
import type { AttributeId, AttributeValue } from '../taxonomy';
import {
  buildL1FallbackPrompt,
  buildL2SystemPrompt,
  l1FallbackPromptVersion,
  l2PromptVersion,
  l2UserText,
} from './prompts';
import {
  judgementOutputSchema,
  judgementRuleViolation,
  ModelError,
  triageOutputSchemaForLlm,
  type JudgeModel,
  type ModelImage,
  type TriageModel,
} from './types';

/** USD per token, from docs/vendor/anthropic/pricing.md (standard, prompts <100k tokens). */
const PRICES: Record<string, { in: number; out: number }> = {
  'claude-sonnet-5-5': { in: 2 / 1e6, out: 10 / 1e6 },
  'claude-haiku-5-5': { in: 0.1 / 1e6, out: 0.5 / 1e6 },
};

export function costOf(model: string, inputTokens: number, outputTokens: number): number {
  const p = PRICES[model];
  return p ? inputTokens * p.in + outputTokens * p.out : 0;
}

/** Map SDK errors onto our retry classes (design.md D6). */
export function classifyAnthropicError(err: unknown): ModelError {
  if (err instanceof ModelError) return err;
  if (err instanceof Anthropic.RateLimitError)
    return new ModelError('rate-limit', err.message, { status: 429 });
  if (
    err instanceof Anthropic.AuthenticationError ||
    err instanceof Anthropic.PermissionDeniedError
  ) {
    return new ModelError('auth', err.message, { status: err.status });
  }
  if (err instanceof Anthropic.InternalServerError || err instanceof Anthropic.APIConnectionError) {
    return new ModelError('transient', err.message, {
      status: (err as { status?: number }).status,
    });
  }
  if (
    err instanceof Anthropic.BadRequestError ||
    err instanceof Anthropic.UnprocessableEntityError
  ) {
    return new ModelError('content', err.message, { status: err.status });
  }
  if (err instanceof Anthropic.APIError)
    return new ModelError('transient', err.message, { status: err.status });
  // SDK-side schema validation of the parsed output
  return new ModelError('invalid-output', (err as Error)?.message ?? String(err));
}

function imageBlock(img: ModelImage) {
  return {
    type: 'image' as const,
    source: {
      type: 'base64' as const,
      media_type: 'image/jpeg' as const,
      data: img.jpeg.toString('base64'),
    },
  };
}

export function createAnthropicClient(apiKey: string, fetchImpl?: typeof fetch) {
  return new Anthropic({
    apiKey,
    maxRetries: 0,
    timeout: 60_000,
    ...(fetchImpl ? { fetch: fetchImpl } : {}),
  });
}

export type Effort = 'low' | 'medium' | 'high';

export function createSonnetJudge(opts: {
  client: Anthropic;
  model: string;
  city: City;
  maxTokens?: number;
  effort?: Effort;
}): JudgeModel {
  const system = buildL2SystemPrompt(opts.city);
  const schema = judgementOutputSchema(opts.city.languages);
  return {
    id: opts.model,
    promptVersion: l2PromptVersion(opts.city),
    async judge(input) {
      let res;
      try {
        res = await opts.client.messages.parse({
          model: opts.model,
          max_tokens: opts.maxTokens ?? 4000,
          system,
          messages: [
            {
              role: 'user',
              content: [
                imageBlock(input),
                { type: 'text', text: l2UserText(input, opts.city.languages) },
              ],
            },
          ],
          output_config: {
            format: zodOutputFormat(schema),
            effort: opts.effort ?? 'low',
          },
        });
      } catch (err) {
        throw classifyAnthropicError(err);
      }
      const raw = res;
      if (res.stop_reason === 'refusal') throw new ModelError('content', 'model refused', { raw });
      if (res.stop_reason === 'max_tokens')
        throw new ModelError('invalid-output', 'output truncated', { raw });
      // Re-validate in app code (design.md D7), plus rules the schema cannot express.
      const parsed = schema.safeParse(res.parsed_output);
      if (!parsed.success) throw new ModelError('invalid-output', parsed.error.message, { raw });
      const rule = judgementRuleViolation(parsed.data);
      if (rule) throw new ModelError('invalid-output', rule, { raw });
      const usage = { inputTokens: res.usage.input_tokens, outputTokens: res.usage.output_tokens };
      return {
        model: opts.model,
        output: parsed.data,
        raw,
        usage,
        costUsd: costOf(opts.model, usage.inputTokens, usage.outputTokens),
      };
    },
  };
}

const SELF_REPORTED: Record<'low' | 'medium' | 'high', number> = {
  low: 0.5,
  medium: 0.75,
  high: 0.9,
};

export function createHaikuTriage(opts: {
  client: Anthropic;
  model: string;
  city: City;
  effort?: Effort;
}): TriageModel {
  const system = buildL1FallbackPrompt(opts.city);
  const promptVersion = l1FallbackPromptVersion(opts.city);
  return {
    id: opts.model,
    async triage(image) {
      let res;
      try {
        res = await opts.client.messages.parse({
          model: opts.model,
          max_tokens: 2000,
          system,
          messages: [
            {
              role: 'user',
              content: [imageBlock(image), { type: 'text', text: 'Triage this photo.' }],
            },
          ],
          output_config: {
            format: zodOutputFormat(triageOutputSchemaForLlm),
            effort: opts.effort ?? 'low',
          },
        });
      } catch (err) {
        throw classifyAnthropicError(err);
      }
      if (res.stop_reason === 'refusal')
        throw new ModelError('content', 'model refused', { raw: res });
      const parsed = triageOutputSchemaForLlm.safeParse(res.parsed_output);
      if (!parsed.success)
        throw new ModelError('invalid-output', parsed.error.message, { raw: res });
      const o = parsed.data;
      const c = SELF_REPORTED[o.confidence];
      const usage = { inputTokens: res.usage.input_tokens, outputTokens: res.usage.output_tokens };
      return {
        model: opts.model,
        promptVersion,
        calibrated: false,
        problemVisible: o.problem_visible,
        family: o.family,
        attributes: o.attributes as Record<AttributeId, AttributeValue>,
        facesVisible: o.faces_visible,
        platesVisible: o.plates_visible,
        confidences: { problem_visible: c, family: c, self_reported: c },
        raw: res,
        usage,
        costUsd: costOf(opts.model, usage.inputTokens, usage.outputTokens),
      };
    },
  };
}

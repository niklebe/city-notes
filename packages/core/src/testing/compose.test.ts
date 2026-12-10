// @feature Platform Infrastructure (platform-infrastructure)
// A variable lives in three places: the env schemas, compose.yaml (per service) and .env.example.
// This holds them together.
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { webEnvSchema, workerEnvSchema } from '../env';

const root = path.resolve(import.meta.dirname, '../../../..');
const composeText = readFileSync(path.join(root, 'compose.yaml'), 'utf8');
const compose = parse(composeText, { merge: true }) as {
  services: Record<string, { environment?: Record<string, string> }>;
};

const keys = (schema: { shape: object }) =>
  Object.keys(schema.shape).filter((k) => k !== 'NODE_ENV');
const received = (service: string) => Object.keys(compose.services[service]!.environment ?? {});

const apps = [
  { service: 'web', own: keys(webEnvSchema) },
  { service: 'worker', own: keys(workerEnvSchema) },
];

describe('compose.yaml', () => {
  it('passes the web app and the worker every variable of their schema', () => {
    for (const { service, own } of apps) {
      expect(own.filter((k) => !received(service).includes(k))).toEqual([]);
    }
  });

  it('gives the dashboard credentials to the dashboard only', () => {
    const holders = Object.keys(compose.services).filter((s) =>
      received(s).some((k) => k.startsWith('BULL_BOARD_')),
    );
    expect(holders).toEqual(['queues']);
  });
});

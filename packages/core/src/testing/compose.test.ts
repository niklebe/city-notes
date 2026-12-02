// @feature Platform Infrastructure (platform-infrastructure)
// A variable lives in three places: the env schemas, compose.yaml (per service) and .env.example.
// This holds them together.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseEnv as parseEnvFile } from 'node:util';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { webEnvSchema, workerEnvSchema } from '../env';

const root = path.resolve(import.meta.dirname, '../../../..');
const composeText = readFileSync(path.join(root, 'compose.yaml'), 'utf8');
const compose = parse(composeText, { merge: true }) as {
  services: Record<string, { environment?: Record<string, string> }>;
};
const example = parseEnvFile(readFileSync(path.join(root, '.env.example'), 'utf8'));

const keys = (schema: { shape: object }) =>
  Object.keys(schema.shape).filter((k) => k !== 'NODE_ENV');
const received = (service: string) => Object.keys(compose.services[service]!.environment ?? {});

const apps = [
  { service: 'web', own: keys(webEnvSchema), other: keys(workerEnvSchema) },
  { service: 'worker', own: keys(workerEnvSchema), other: keys(webEnvSchema) },
];

describe('compose.yaml', () => {
  it.each(apps)('passes $service every variable of its schema', ({ service, own }) => {
    expect(own.filter((k) => !received(service).includes(k))).toEqual([]);
  });

  it.each(apps)(
    "passes $service none of the other app's own variables",
    ({ service, own, other }) => {
      expect(received(service).filter((k) => other.includes(k) && !own.includes(k))).toEqual([]);
    },
  );

  it('gives the dashboard credentials to the dashboard only', () => {
    const holders = Object.keys(compose.services).filter((s) =>
      received(s).some((k) => k.startsWith('BULL_BOARD_')),
    );
    expect(holders).toEqual(['queues']);
  });

  it('gives the Owner credentials to the migrator only', () => {
    const holders = Object.keys(compose.services).filter((s) =>
      received(s).some((k) => k === 'OWNER_EMAIL' || k === 'OWNER_PASSWORD'),
    );
    expect(holders).toEqual(['migrate']);
  });

  it('references only variables that .env.example sets', () => {
    // Comments aside, and `$$` is a literal dollar for the container.
    const code = composeText.replace(/^\s*#.*$/gm, '').replaceAll('$$', '');
    const referenced = [...code.matchAll(/\$\{?([A-Z_][A-Z0-9_]*)/g)].map((m) => m[1]!);
    expect(referenced.length).toBeGreaterThan(0);
    expect([...new Set(referenced)].filter((k) => !(k in example))).toEqual([]);
  });
});

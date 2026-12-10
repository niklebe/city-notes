// @feature City Note Capture (city-note-capture)
// @feature Design Review (public-visual-design)
import { readFileSync } from 'node:fs';
import type { BrowserContext } from '@playwright/test';
import { OWNER_STATE } from './owner-session';

export async function signInAsOwner(context: BrowserContext) {
  const state = JSON.parse(readFileSync(OWNER_STATE, 'utf8')) as {
    cookies: Parameters<BrowserContext['addCookies']>[0];
  };
  await context.addCookies(state.cookies);
}

/** A tiny valid JPEG (1x1 px). */
export const TINY_JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==',
  'base64',
);

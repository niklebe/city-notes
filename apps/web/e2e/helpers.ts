// @feature City Note Capture (city-note-capture)
import type { BrowserContext } from '@playwright/test';
import { OWNER_COOKIE, signOwnerSession } from '@ra/core/auth';
import { envExample } from '../playwright.config';

export async function signInAsOwner(context: BrowserContext) {
  const token = signOwnerSession(Number(envExample.OWNER_SECRET_VERSION), envExample.SESSION_KEY!);
  await context.addCookies([
    { name: OWNER_COOKIE, value: token, url: 'http://localhost:3400', httpOnly: true },
  ]);
}

/** A tiny valid JPEG (1x1 px). */
export const TINY_JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==',
  'base64',
);

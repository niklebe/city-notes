// @feature Platform Infrastructure (platform-infrastructure)
// @feature Design Review (public-visual-design)
// The e2e Owner: one real sign-in per run (global setup), its cookies reused by the tests.
import path from 'node:path';
import { envExample } from '../playwright.config';

export const OWNER = { email: envExample.OWNER_EMAIL!, password: envExample.OWNER_PASSWORD! };
export const OWNER_STATE = path.resolve(import.meta.dirname, '.auth/owner.json');

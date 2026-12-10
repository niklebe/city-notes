// @feature Map And List Browsing (browse-map-and-list)
// @feature Owner Interface Language (owner-interface-language)
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from '../../proxy';

describe('proxy', () => {
  const req = (path: string, headers: Record<string, string> = {}) =>
    new NextRequest(new URL(path, 'http://localhost:3000'), { headers });

  it('redirects a Greek browser from / to /el, uncached', () => {
    const res = proxy(req('/', { 'accept-language': 'el-GR,el;q=0.9' }));
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get('location')!).pathname).toBe('/el');
    expect(res.headers.get('cache-control')).toBe('private, no-store');
  });
});

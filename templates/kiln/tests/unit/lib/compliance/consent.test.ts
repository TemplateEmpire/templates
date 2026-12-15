// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { getConsent, encodeConsentCookie } from '@/lib/compliance/consent';

function fakeRequest(opts: { cookies?: Record<string, string>; headers?: Record<string, string> }) {
  const cookies = opts.cookies ?? {};
  const headers = opts.headers ?? {};
  return {
    cookies: {
      get: (name: string) => (cookies[name] !== undefined ? { value: cookies[name] } : undefined),
    },
    headers: {
      get: (name: string) => headers[name] ?? null,
    },
  };
}

describe('getConsent', () => {
  it('returns default-deny when no cookie and no GPC header', () => {
    expect(getConsent(fakeRequest({}))).toEqual({
      analytics: false,
      marketing: false,
      source: 'none',
    });
  });

  it('honours Sec-GPC: 1 even when no cookie is set', () => {
    const result = getConsent(fakeRequest({ headers: { 'Sec-GPC': '1' } }));
    expect(result).toEqual({ analytics: false, marketing: false, source: 'gpc' });
  });

  it('Sec-GPC overrides a stale "accept" cookie (live signal beats cache)', () => {
    const cookie = encodeConsentCookie({ analytics: true, marketing: true, source: 'banner' });
    const result = getConsent(fakeRequest({ cookies: { consent: cookie }, headers: { 'Sec-GPC': '1' } }));
    expect(result).toEqual({ analytics: false, marketing: false, source: 'gpc' });
  });

  it('honours Do Not Track as the same opt-out signal as GPC', () => {
    const cookie = encodeConsentCookie({ analytics: true, marketing: true, source: 'banner' });
    const result = getConsent(fakeRequest({ cookies: { consent: cookie }, headers: { DNT: '1' } }));
    expect(result).toEqual({ analytics: false, marketing: false, source: 'gpc' });
  });

  it('reads accept cookie correctly', () => {
    const cookie = encodeConsentCookie({ analytics: true, marketing: false, source: 'banner' });
    expect(getConsent(fakeRequest({ cookies: { consent: cookie } }))).toEqual({
      analytics: true,
      marketing: false,
      source: 'banner',
    });
  });

  it('reads reject cookie correctly', () => {
    const cookie = encodeConsentCookie({ analytics: false, marketing: false, source: 'banner' });
    expect(getConsent(fakeRequest({ cookies: { consent: cookie } }))).toEqual({
      analytics: false,
      marketing: false,
      source: 'banner',
    });
  });

  it('round-trips settings consent source correctly', () => {
    const cookie = encodeConsentCookie({ analytics: true, marketing: false, source: 'settings' });
    expect(getConsent(fakeRequest({ cookies: { consent: cookie } }))).toEqual({
      analytics: true,
      marketing: false,
      source: 'settings',
    });
  });

  it('fails closed on a malformed cookie', () => {
    expect(getConsent(fakeRequest({ cookies: { consent: 'not-json' } }))).toEqual({
      analytics: false,
      marketing: false,
      source: 'none',
    });
  });

  it('handles case-insensitive Sec-GPC header', () => {
    // Some proxies / runtimes lowercase headers.
    const result = getConsent(fakeRequest({ headers: { 'sec-gpc': '1' } }));
    expect(result.source).toBe('gpc');
  });

  it('handles case-insensitive DNT header', () => {
    const result = getConsent(fakeRequest({ headers: { dnt: '1' } }));
    expect(result.source).toBe('gpc');
  });
});

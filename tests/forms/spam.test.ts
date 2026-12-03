import { beforeEach, describe, expect, it } from 'vitest';
import { clientIp, escapeHtml, honeypotTripped, rateLimited, resetRateLimits, tooFast } from '@/lib/forms/spam';

beforeEach(() => resetRateLimits());

describe('form spam layers', () => {
  it('escapes every HTML-significant character', () => {
    expect(escapeHtml(`<img src=x onerror="alert('1')">&`)).toBe(
      '&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt;&amp;'
    );
  });

  it('allows three requests per IP per route in ten minutes', () => {
    const t = 1_000_000;
    expect([1, 2, 3].map(() => rateLimited('inquiry', '1.2.3.4', 3, 600_000, t))).toEqual([false, false, false]);
    expect(rateLimited('inquiry', '1.2.3.4', 3, 600_000, t)).toBe(true);
    expect(rateLimited('contact', '1.2.3.4', 3, 600_000, t)).toBe(false);
    expect(rateLimited('inquiry', '5.6.7.8', 3, 600_000, t)).toBe(false);
    expect(rateLimited('inquiry', '1.2.3.4', 3, 600_000, t + 600_000)).toBe(false);
  });

  it('takes the first forwarded address', () => {
    expect(clientIp(new Headers({ 'x-forwarded-for': '9.9.9.9, 10.0.0.1' }))).toBe('9.9.9.9');
    expect(clientIp(new Headers())).toBe('unknown');
  });

  it('catches a filled honeypot and a form sent too fast', () => {
    expect(honeypotTripped('http://spam')).toBe(true);
    expect(honeypotTripped('  ')).toBe(false);
    expect(honeypotTripped(undefined)).toBe(false);
    const now = Date.parse('2026-12-03T12:00:10Z');
    expect(tooFast('2026-12-03T12:00:09Z', 3000, now)).toBe(true);
    expect(tooFast('2026-12-03T12:00:00Z', 3000, now)).toBe(false);
    expect(tooFast(undefined, 3000, now)).toBe(true);
    expect(tooFast('garbage', 3000, now)).toBe(true);
  });
});

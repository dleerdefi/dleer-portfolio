// The spam layers the contact and inquiry routes share: a per-IP rate limit, a honeypot field, a
// minimum time on the form, and HTML escaping for every visitor-typed value that goes into an email.

const stores = new Map<string, Map<string, { count: number; resetAt: number }>>();

/** The visitor's IP from the proxy headers, or "unknown". */
export function clientIp(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0].trim() || headers.get('x-real-ip') || 'unknown';
}

/**
 * True when this IP has used up its `limit` requests to `route` in the current window. In memory
 * (it resets on a redeploy); each route keeps its own count.
 */
export function rateLimited(route: string, ip: string, limit = 3, windowMs = 10 * 60 * 1000, now = Date.now()): boolean {
  let store = stores.get(route);
  if (!store) stores.set(route, (store = new Map()));
  const entry = store.get(ip);
  if (entry && now < entry.resetAt) {
    if (entry.count >= limit) return true;
    entry.count++;
    return false;
  }
  store.set(ip, { count: 1, resetAt: now + windowMs });
  return false;
}

/** For tests: forget every count. */
export function resetRateLimits() {
  stores.clear();
}

/** The hidden field a person never fills. */
export const honeypotTripped = (value: unknown) => typeof value === 'string' && value.trim() !== '';

/** Sent less than `minMs` after the form was drawn (or with no valid draw time): a bot. */
export function tooFast(renderedAt: unknown, minMs = 3000, now = Date.now()): boolean {
  const t = typeof renderedAt === 'string' || typeof renderedAt === 'number' ? new Date(renderedAt).getTime() : NaN;
  return !Number.isFinite(t) || now - t < minMs;
}

/** Escapes text for HTML, attributes included. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** The basic address shape both forms accept. */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

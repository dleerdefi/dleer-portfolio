// Where a visit came from, for the inquiry email: the utm_* parameters, the first page of the
// visit and the referring site's host. Read once per visit (hooks/useVisitSource.ts) and kept in
// sessionStorage; no cookies, no third-party scripts.

export interface VisitSource {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  /** The path (and query) the visit started on */
  landing?: string;
  /** The referring site's host, left out when it is this site or there is none */
  referrer?: string;
}

export const SOURCE_KEY = 'visit-source';

const clip = (value: string | null | undefined, max: number) => {
  const v = value?.trim();
  return v ? v.slice(0, max) : undefined;
};

/** The source of a visit that starts at `href`, arriving from `referrer` (document.referrer). */
export function parseSource(href: string, referrer: string): VisitSource {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return {};
  }
  const params = url.searchParams;
  let refHost: string | undefined;
  try {
    const host = referrer ? new URL(referrer).hostname : '';
    refHost = host && host !== url.hostname ? host : undefined;
  } catch {
    refHost = undefined;
  }
  const source: VisitSource = {
    utm_source: clip(params.get('utm_source'), 100),
    utm_medium: clip(params.get('utm_medium'), 100),
    utm_campaign: clip(params.get('utm_campaign'), 100),
    landing: clip(url.pathname + url.search, 300),
    referrer: refHost?.slice(0, 200),
  };
  return Object.fromEntries(Object.entries(source).filter(([, v]) => v !== undefined)) as VisitSource;
}

/** What the inquiry subject calls the source: utm_source, else the referrer, else "direct". */
export const sourceLabel = (s: VisitSource) => s.utm_source || s.referrer || 'direct';

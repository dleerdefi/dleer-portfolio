import 'server-only';
import { allServices } from 'content-collections';
import type { ServicesPage } from './services-schema';

// The services page (/construction): off by default. NEXT_PUBLIC_* is inlined at build time, so a
// flag-off build folds every entry point away; redeploy after changing it.
export const servicesEnabled = () => process.env.NEXT_PUBLIC_FEATURE_SERVICES === 'true';

/** The services page's words (content/services/<slug>.mdx), or null when the file is missing. */
export function servicesPage(slug = 'construction'): ServicesPage | null {
  return (allServices.find((s) => s.slug === slug) as ServicesPage | undefined) ?? null;
}

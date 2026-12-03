import { labEnabled } from './lab/flag';

// Site paths that exist only while their feature flag is on. A project's link to one of them
// (content/projects/*/index.mdx `links`) is left out with the flag off, so a link row never leads
// to a 404 in a build that has the feature turned off.
const FLAGGED: [prefix: string, enabled: () => boolean][] = [
  ['/lab', labEnabled],
  ['/construction', () => process.env.NEXT_PUBLIC_FEATURE_SERVICES === 'true'],
];

/** False for a site path under a feature that is off; true for every other link. */
export function linkAvailable(url: string): boolean {
  if (!url.startsWith('/')) return true;
  const path = url.split(/[?#]/)[0];
  return FLAGGED.every(([prefix, enabled]) => !(path === prefix || path.startsWith(`${prefix}/`)) || enabled());
}

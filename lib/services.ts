import 'server-only';
import { allServices } from 'content-collections';
import type { ServicesPage } from './services-schema';
import { postSummaries, projectSummaries } from './content-index';

// The services page (/construction): off by default. NEXT_PUBLIC_* is inlined at build time, so a
// flag-off build folds every entry point away; redeploy after changing it.
export const servicesEnabled = () => process.env.NEXT_PUBLIC_FEATURE_SERVICES === 'true';

/** The services page's words (content/services/<slug>.mdx), or null when the file is missing. */
export function servicesPage(slug = 'construction'): ServicesPage | null {
  return (allServices.find((s) => s.slug === slug) as ServicesPage | undefined) ?? null;
}

/**
 * Where the auto-reply points a new lead while they wait: the page's tutorials and writing when it
 * shows them, then each tool's repository. Absolute URLs, for an email.
 */
export function servicesLinks(siteUrl: string, slug = 'construction'): { label: string; url: string }[] {
  const page = servicesPage(slug);
  if (!page) return [];
  const base = `${siteUrl.replace(/\/+$/, '')}/${slug}`;
  const links: { label: string; url: string }[] = [];
  if (page.tutorials.videos.length > 0) links.push({ label: page.tutorials.heading, url: `${base}#tutorials` });
  if (postSummaries().some((p) => p.tags.includes(page.writing.tag))) {
    links.push({ label: page.writing.heading, url: `${base}#writing` });
  }
  const projects = projectSummaries();
  for (const slugOf of page.tools.projects) {
    const project = projects.find((p) => p.slug === slugOf);
    if (project?.github) links.push({ label: `${project.title} on GitHub`, url: project.github });
  }
  return links;
}

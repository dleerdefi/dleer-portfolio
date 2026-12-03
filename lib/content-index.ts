import 'server-only';
import { allBlogs, allProjects } from 'content-collections';
import type { PostSummary, ProjectSummary } from './content-types';
import { effectiveStatus } from './projects';
import { linkAvailable } from './site-paths';

/**
 * Every project, in content-collections order, without its MDX or HTML. Metrics are as written:
 * pages that show them pass the list through `withGitHubStats` (lib/github.ts), which fills the
 * "github" values or drops them.
 */
export function projectSummaries(today?: string): ProjectSummary[] {
  return allProjects.map((p) => ({
    slug: p.slug,
    url: p.url,
    title: p.title,
    summary: p.summary,
    date: p.date,
    status: effectiveStatus(p.status, p.release_date, today),
    ...(p.release_date ? { releaseDate: p.release_date } : {}),
    featured: p.featured,
    ...(p.featured_rank ? { featuredRank: p.featured_rank } : {}),
    tags: p.tags,
    tech: p.tech,
    ...(p.github ? { github: p.github } : {}),
    ...(p.demo ? { demo: p.demo } : {}),
    ...(p.hero ? { hero: p.hero } : {}),
    ...(p.coverText ? { coverText: p.coverText } : {}),
    ...(p.audience ? { audience: p.audience } : {}),
    metrics: p.metrics,
    links: p.links.filter((l) => linkAvailable(l.url) && postLinkAvailable(l.url)),
  }));
}

/**
 * Whether a post can be opened: published ones always; drafts only outside a production build,
 * so `npm run dev` previews them and the deployed site answers 404.
 */
export const postVisible = (status: string) => status === 'published' || process.env.NODE_ENV !== 'production';

/** A project link to a post (`/blog/<slug>`) stays only while that post can be opened. */
function postLinkAvailable(url: string): boolean {
  const slug = url.match(/^\/blog\/([^/?#]+)/)?.[1];
  if (!slug) return true;
  const post = allBlogs.find((b) => b.slug === slug);
  return !!post && postVisible(post.status);
}

/** Published posts, in content-collections order, without their MDX or HTML. */
export function postSummaries(): PostSummary[] {
  return allBlogs
    .filter((b) => b.status === 'published')
    .map((b) => ({
      slug: b.slug,
      url: b.url,
      title: b.title,
      summary: b.summary,
      date: b.date,
      tags: b.tags,
      readingTime: b.readingTime,
    }));
}

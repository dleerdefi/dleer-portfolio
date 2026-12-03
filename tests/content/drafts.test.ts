import { afterEach, describe, expect, it, vi } from 'vitest';

// Draft posts: viewable in `npm run dev`, 404 in a production build, and a project's link to one
// stays hidden until it is published.
vi.mock('content-collections', () => {
  const post = (slug: string, status: string) => ({ slug, status, title: slug, summary: '', date: '2026-12-03', tags: [], url: `/blog/${slug}`, readingTime: '1 min', mdx: '', content: '' });
  return {
    allBlogs: [post('live', 'published'), post('held', 'draft')],
    allServices: [],
    allProjects: [
      {
        slug: 'tool', url: '/projects/tool', title: 'Tool', summary: '', date: '2026-01-01', status: 'production',
        featured: false, tags: [], tech: [], metrics: [],
        links: [
          { label: 'Read: live', url: '/blog/live' },
          { label: 'Read: held', url: '/blog/held' },
          { label: 'Elsewhere', url: 'https://example.com' },
        ],
      },
    ],
  };
});

afterEach(() => vi.unstubAllEnvs());

describe('draft posts', () => {
  it('are left out of a production build and its project links', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const { generateStaticParams, default: Page } = await import('@/app/blog/[slug]/page');
    expect(generateStaticParams()).toEqual([{ slug: 'live' }]);
    await expect(Page({ params: Promise.resolve({ slug: 'held' }) })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/);
    const { projectSummaries } = await import('@/lib/content-index');
    expect(projectSummaries()[0].links.map((l) => l.label)).toEqual(['Read: live', 'Elsewhere']);
  });

  it('can be opened in development', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    const { generateStaticParams } = await import('@/app/blog/[slug]/page');
    expect(generateStaticParams()).toEqual([{ slug: 'live' }, { slug: 'held' }]);
    const { projectSummaries, postSummaries } = await import('@/lib/content-index');
    expect(projectSummaries()[0].links).toHaveLength(3);
    // Lists show published posts only, in development too
    expect(postSummaries().map((p) => p.slug)).toEqual(['live']);
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';

// NEXT_PUBLIC_FEATURE_SERVICES: off by default; off, /construction 404s and the sitemap leaves it out.
vi.mock('content-collections', () => ({ allBlogs: [], allProjects: [], allServices: [] }));

afterEach(() => vi.unstubAllEnvs());

describe('services flag', () => {
  it('is off unless set to true', async () => {
    const { servicesEnabled } = await import('@/lib/services');
    vi.stubEnv('NEXT_PUBLIC_FEATURE_SERVICES', undefined);
    expect(servicesEnabled()).toBe(false);
    vi.stubEnv('NEXT_PUBLIC_FEATURE_SERVICES', 'yes');
    expect(servicesEnabled()).toBe(false);
    vi.stubEnv('NEXT_PUBLIC_FEATURE_SERVICES', 'true');
    expect(servicesEnabled()).toBe(true);
  });

  it('puts /construction in the sitemap only with the flag on', async () => {
    const { default: sitemap } = await import('@/app/sitemap');
    const urls = () => sitemap().map((e) => e.url);
    vi.stubEnv('NEXT_PUBLIC_FEATURE_SERVICES', 'false');
    expect(urls().some((u) => u.endsWith('/construction'))).toBe(false);
    vi.stubEnv('NEXT_PUBLIC_FEATURE_SERVICES', 'true');
    expect(sitemap().find((e) => e.url.endsWith('/construction'))?.priority).toBe(0.9);
  });

  it('404s the page with the flag off', async () => {
    vi.stubEnv('NEXT_PUBLIC_FEATURE_SERVICES', 'false');
    const { default: Page } = await import('@/app/construction/page');
    await expect(Page()).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/);
  });
});

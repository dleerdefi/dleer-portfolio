import { afterEach, describe, expect, it, vi } from 'vitest';
import { linkAvailable } from '@/lib/site-paths';
import { keywordList } from '@/config/portfolio.config';

afterEach(() => vi.unstubAllEnvs());

describe('project links to flagged site paths', () => {
  it('leaves out /construction and /lab links while their flag is off', () => {
    vi.stubEnv('NEXT_PUBLIC_FEATURE_SERVICES', 'false');
    vi.stubEnv('NEXT_PUBLIC_FEATURE_LAB', 'false');
    expect(linkAvailable('/construction')).toBe(false);
    expect(linkAvailable('/construction#inquiry')).toBe(false);
    expect(linkAvailable('/lab')).toBe(false);
    expect(linkAvailable('/lab/threats')).toBe(false);
    expect(linkAvailable('/laboratory')).toBe(true);
    expect(linkAvailable('/projects/agentcm')).toBe(true);
    expect(linkAvailable('https://github.com/x/lab')).toBe(true);
  });

  it('keeps them with the flag on', () => {
    vi.stubEnv('NEXT_PUBLIC_FEATURE_SERVICES', 'true');
    vi.stubEnv('NEXT_PUBLIC_FEATURE_LAB', 'true');
    expect(linkAvailable('/construction')).toBe(true);
    expect(linkAvailable('/lab')).toBe(true);
  });
});

describe('NEXT_PUBLIC_SEO_KEYWORDS', () => {
  it('splits on commas, trimmed, and falls back when empty', () => {
    expect(keywordList('construction, AI ,Claude Code,,')).toEqual(['construction', 'AI', 'Claude Code']);
    expect(keywordList(' , ')).toBeUndefined();
    expect(keywordList(undefined)).toBeUndefined();
  });
});

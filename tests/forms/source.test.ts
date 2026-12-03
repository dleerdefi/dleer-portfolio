import { describe, expect, it } from 'vitest';
import { parseSource, sourceLabel } from '@/lib/forms/source';

describe('visit source', () => {
  it('reads the utm parameters, the landing path and the referring host', () => {
    const s = parseSource(
      'https://site.example/blog/post?utm_source=github&utm_medium=readme&utm_campaign=launch',
      'https://github.com/someone/repo'
    );
    expect(s).toEqual({
      utm_source: 'github',
      utm_medium: 'readme',
      utm_campaign: 'launch',
      landing: '/blog/post?utm_source=github&utm_medium=readme&utm_campaign=launch',
      referrer: 'github.com',
    });
  });

  it('leaves out what is missing, and a referrer on the same site', () => {
    expect(parseSource('https://site.example/construction', 'https://site.example/')).toEqual({ landing: '/construction' });
    expect(parseSource('https://site.example/', '')).toEqual({ landing: '/' });
  });

  it('survives a malformed referrer or address', () => {
    expect(parseSource('https://site.example/', 'not a url')).toEqual({ landing: '/' });
    expect(parseSource('nope', '')).toEqual({});
  });

  it('clips long values', () => {
    const s = parseSource(`https://site.example/?utm_source=${'a'.repeat(500)}`, '');
    expect(s.utm_source).toHaveLength(100);
  });

  it('labels the source: utm_source, else the referrer, else direct', () => {
    expect(sourceLabel({ utm_source: 'youtube', referrer: 'google.com' })).toBe('youtube');
    expect(sourceLabel({ referrer: 'google.com' })).toBe('google.com');
    expect(sourceLabel({})).toBe('direct');
  });
});

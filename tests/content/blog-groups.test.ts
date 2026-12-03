import { describe, expect, it } from 'vitest';
import { groupPosts } from '@/lib/blog-groups';
import type { PostSummary } from '@/lib/content-types';

const post = (slug: string, tags: string[]): PostSummary => ({ slug, url: `/blog/${slug}`, title: slug, summary: '', date: '2026-12-03', tags, readingTime: '1 min' });
const groups = { tag: 'construction', heading: 'Construction and AI', earlier: 'Earlier writing' };

describe('/blog groups', () => {
  it('puts the tagged posts first and the rest, with the archive note, after', () => {
    const result = groupPosts([post('a', ['ai']), post('b', ['construction']), post('c', [])], groups);
    expect(result.map((g) => [g.heading, g.posts.map((p) => p.slug), g.archive])).toEqual([
      ['Construction and AI', ['b'], false],
      ['Earlier writing', ['a', 'c'], true],
    ]);
  });

  it('is one plain list without the setting or without a tagged post', () => {
    const posts = [post('a', ['ai'])];
    expect(groupPosts(posts)).toEqual([{ posts, archive: true }]);
    expect(groupPosts(posts, groups)).toEqual([{ posts, archive: true }]);
  });

  it('has no earlier group when every post is tagged', () => {
    expect(groupPosts([post('b', ['construction'])], groups)).toHaveLength(1);
  });
});

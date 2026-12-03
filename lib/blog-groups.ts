import type { PostSummary } from './content-types';

export interface PostGroup {
  /** No heading: the one plain list /blog shows without groups */
  heading?: string;
  posts: PostSummary[];
  /** The group the archive note goes under */
  archive: boolean;
}

/**
 * /blog's groups. With the services page's `writing.blog` set (and the flag on), the posts tagged
 * `writing.tag` come first under their heading and the rest follow under `earlier`, which carries
 * the archive note; while no post has the tag, or without that setting, it is one plain list.
 */
export function groupPosts(posts: PostSummary[], groups?: { tag: string; heading: string; earlier: string }): PostGroup[] {
  const current = groups ? posts.filter((p) => p.tags.includes(groups.tag)) : [];
  if (!groups || current.length === 0) return [{ posts, archive: true }];
  const earlier = posts.filter((p) => !p.tags.includes(groups.tag));
  return [
    { heading: groups.heading, posts: current, archive: false },
    ...(earlier.length > 0 ? [{ heading: groups.earlier, posts: earlier, archive: true }] : []),
  ];
}

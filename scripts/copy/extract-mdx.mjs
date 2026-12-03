// The visible strings in a content file: its frontmatter (titles, summaries, labels, and every
// word of the services page) and its body, block by block, parsed with the remark packages
// the site's MDX already installs. Code blocks and the <Terminal> and <Window> diagrams are
// exact terms, not prose, and stay out.
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';

const CODE_COMPONENTS = new Set(['Terminal', 'Window', 'Code', 'CodeBlock', 'Mermaid']);
const IMAGE_COMPONENTS = new Set(['img', 'Image', 'Figure']);
const ATTR_KINDS = { title: 'heading', caption: 'text', alt: 'alt', label: 'label', description: 'text' };

/** Frontmatter keys that hold no copy (ids, paths, dates, flags) */
const SKIP_KEYS = new Set([
  'slug', 'href', 'url', 'id', 'tag', 'tags', 'projects', 'src', 'date', 'updated', 'release_date', 'status',
  'featured', 'featured_rank', 'github', 'demo', 'series', 'type', 'audio',
]);
/** Keys that are an image path on a project or post, but a block of copy elsewhere (the services hero) */
const IMAGE_KEYS = new Set(['hero', 'cover', 'image']);
const KEY_KINDS = {
  title: 'heading', heading: 'heading', name: 'heading', label: 'label', cta: 'label', secondary: 'label', primary: 'label',
  earlier: 'label', description: 'description', summary: 'description', tech: 'tag', a: 'paragraph',
  body: 'paragraph', pitch: 'paragraph', intro: 'paragraph', outcome: 'text', footer: 'paragraph',
  format: 'text', q: 'text', audience: 'text', value: 'metric',
};

function inlineText(node) {
  switch (node.type) {
    case 'text': return node.value;
    case 'inlineCode': return `\`${node.value}\``;
    case 'break': return ' ';
    case 'image': case 'footnoteReference': case 'html': return '';
    case 'mdxTextExpression': return node.value.trim().startsWith('/*') ? '' : '{…}';
    default: return (node.children ?? []).map(inlineText).join('');
  }
}

function attr(node, name) {
  const a = node.attributes?.find((x) => x.type === 'mdxJsxAttribute' && x.name === name);
  if (!a) return undefined;
  return typeof a.value === 'string' ? a.value : null; // null: an expression
}

/** Rows ({ line, kind, text, missingAlt? }) for a Markdown or MDX body */
export function extractBody(body, { mdx = true, lineOffset = 0 } = {}) {
  const processor = unified().use(remarkParse).use(remarkGfm);
  if (mdx) processor.use(remarkMdx);
  const tree = processor.parse(body);
  const rows = [];
  const add = (node, kind, text, extra = {}) => {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (clean || extra.missingAlt) rows.push({ line: (node.position?.start.line ?? 1) + lineOffset, kind, text: clean, ...extra });
  };
  const images = (node) => {
    if (node.type === 'image') add(node, 'alt', node.alt ?? '', node.alt ? {} : { missingAlt: true });
    if (node.type === 'html' && !mdx) {
      for (const m of node.value.matchAll(/<img\b[^>]*>/g)) {
        const alt = m[0].match(/\balt="([^"]*)"/);
        add(node, 'alt', alt?.[1] ?? '', alt ? {} : { missingAlt: true });
      }
    }
    (node.children ?? []).forEach(images);
  };

  function walk(node) {
    switch (node.type) {
      case 'heading': add(node, 'heading', inlineText(node)); return;
      case 'paragraph': {
        const parts = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
        const onlyLink = parts.length === 1 && parts[0].type === 'link';
        add(node, onlyLink ? 'label' : 'paragraph', inlineText(node));
        images(node);
        return;
      }
      case 'listItem': {
        const own = node.children.filter((c) => c.type === 'paragraph');
        add(node, 'list-item', own.map(inlineText).join(' '));
        own.forEach(images);
        node.children.filter((c) => c.type !== 'paragraph').forEach(walk);
        return;
      }
      case 'tableCell': add(node, 'table-cell', inlineText(node)); images(node); return;
      case 'code': case 'mdxjsEsm': case 'mdxFlowExpression': case 'thematicBreak': case 'definition': return;
      case 'html': images(node); return;
      case 'mdxJsxFlowElement': case 'mdxJsxTextElement': {
        if (CODE_COMPONENTS.has(node.name)) return;
        for (const [name, kind] of Object.entries(ATTR_KINDS)) {
          const value = attr(node, name);
          if (value) add(node, kind, value);
        }
        if (IMAGE_COMPONENTS.has(node.name) && attr(node, 'alt') === undefined) add(node, 'alt', '', { missingAlt: true });
        (node.children ?? []).forEach(walk);
        return;
      }
      default: (node.children ?? []).forEach(walk);
    }
  }
  walk(tree);
  return rows;
}

/** Rows for a frontmatter object: each string that a visitor reads, with its kind */
export function extractFrontmatter(data, source) {
  const lines = source.split('\n');
  const rows = [];
  let cursor = 0;
  const lineOf = (text, key) => {
    const probe = text.split(/\s+/).slice(0, 4).join(' ').replace(/["\\]/g, '');
    const has = (l) => l.replace(/["\\]/g, '').includes(probe);
    const find = (from, test) => lines.findIndex((l, i) => i >= from && test(l));
    const keyed = (l) => has(l) && new RegExp(`(^|[\\s{,])${key}:`).test(l);
    let i = find(cursor, keyed);
    if (i < 0) i = find(cursor, has);
    if (i < 0) i = find(0, has);
    if (i >= 0) cursor = i;
    return (i < 0 ? 0 : i) + 1;
  };
  const walk = (value, key, depth, kindHint) => {
    if (SKIP_KEYS.has(key) || (IMAGE_KEYS.has(key) && typeof value === 'string')) return;
    if (typeof value === 'number' && key === 'value') value = String(value);
    if (typeof value === 'string') {
      let kind = KEY_KINDS[key] ?? kindHint ?? 'text';
      if (depth === 0 && key === 'title') kind = 'page-title';
      if (key === 'value' && value === 'github') return;
      if (/\p{L}|\p{N}/u.test(value)) {
        rows.push({ line: lineOf(value, key), kind, text: value.replace(/\s+/g, ' ').trim(), ...(depth === 0 ? { top: true } : {}) });
      }
    } else if (Array.isArray(value)) {
      for (const item of value) walk(item, key, depth + 1, KEY_KINDS[key] ?? 'list-item');
    } else if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) walk(v, k, depth + 1);
    }
  };
  for (const [k, v] of Object.entries(data)) walk(v, k, 0);
  return rows;
}

/** Rows for a whole content file: frontmatter, then body */
export function extractContent(file, source) {
  const parsed = matter(source);
  const start = source.length - parsed.content.length;
  const lineOffset = source.slice(0, start).split('\n').length - 1;
  return [
    ...extractFrontmatter(parsed.data, source.slice(0, start)),
    ...extractBody(parsed.content, { mdx: file.endsWith('.mdx'), lineOffset }),
  ];
}

/** Front matter fields the lint and the facts read (status, title) */
export function frontmatter(source) {
  return matter(source).data;
}

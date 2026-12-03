// Every visible string on dleer.ai, as rows: { id, file, line, location, surface, page, reader,
// kind, text, words, draft?, missingAlt?, ignore? }. The inventory, the facts and the lint all
// read the site through this one function, so before and after are measured the same way.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { extractCode } from './extract-code.mjs';
import { extractContent } from './extract-mdx.mjs';
import { CODE_ROOTS, CODE_SKIP, RAILWAY, SURFACES, codePlace, contentPlace, READERS } from './surfaces.mjs';
import { wordCount } from './text.mjs';
import matter from 'gray-matter';

export const ROOT = new URL('../../', import.meta.url).pathname;

/**
 * @typedef {{
 *   id: string, file: string, line: number, location: string, surface: string, page: string,
 *   reader: string, kind: string, text: string, words: number, draft?: boolean, metadata?: boolean,
 *   missingAlt?: boolean, searchOnly?: boolean, ignore?: { rules: Set<number>, reason: string },
 * }} CopyRow
 */

/** Files under `path` (or `path` itself, when it is a file) that pass `test`, relative to the root */
function listFiles(path, test) {
  const abs = join(ROOT, path);
  if (!existsSync(abs)) return [];
  if (statSync(abs).isFile()) return test(path) ? [path] : [];
  return readdirSync(abs, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => relative(ROOT, join(d.parentPath ?? d.path, d.name)))
    .filter(test)
    .sort();
}

/** `copy-lint-ignore 3, 7: reason` on the row's line or the line above it */
function ignoreMarker(lines, line) {
  for (const text of [lines[line - 1], lines[line - 2]]) {
    const m = text?.match(/copy-lint-ignore\s+([\d,\s]+?)(?::\s*(.*?))?\s*(?:\*\/|-->|\}|$)/);
    if (m) return { rules: new Set(m[1].split(/[,\s]+/).filter(Boolean).map(Number)), reason: (m[2] ?? '').trim() };
  }
  return undefined;
}

/** The Railway values, from the environment; `envFile` (or .env.local) is loaded first if present */
export function railwayValues(envFile) {
  const file = envFile ?? join(ROOT, '.env.local');
  const values = {};
  if (existsSync(file)) {
    const saved = { ...process.env };
    process.loadEnvFile(file);
    for (const { name } of RAILWAY) values[name] = process.env[name];
    for (const key of Object.keys(process.env)) if (!(key in saved)) delete process.env[key];
    Object.assign(process.env, saved);
  } else {
    for (const { name } of RAILWAY) values[name] = process.env[name];
  }
  for (const k of Object.keys(values)) if (values[k]) values[k] = values[k].replace(/\\\$/g, '$');
  return values;
}

/**
 * All rows, in the audit's order: surface, then file, then line
 * @param {{ envFile?: string }} [options]
 * @returns {CopyRow[]}
 */
export function collect({ envFile } = {}) {
  /** @type {CopyRow[]} */
  const rows = [];
  const push = (file, place, extracted, source, extra = {}) => {
    const lines = source.split('\n');
    for (const r of extracted) {
      const where = r.metadata ? codePlace(file, { isMetadata: true }) : place;
      rows.push({ ...r, ...where, ...extra, file, location: `${file}:${r.line}`, ignore: ignoreMarker(lines, r.line) });
    }
  };

  const values = railwayValues(envFile);
  for (const v of RAILWAY) {
    const text = values[v.name]?.trim();
    if (!text) continue;
    rows.push({
      file: `railway:${v.name}`, line: 0, location: `railway:${v.name}`, kind: v.kind, text,
      surface: v.surface, page: '/', reader: READERS.buyer,
    });
  }

  const content = [
    ...listFiles('content', (f) => /\.mdx?$/.test(f)),
    'README.md',
  ];
  for (const file of content) {
    const source = readFileSync(join(ROOT, file), 'utf8');
    const place = contentPlace(file);
    const draft = file.startsWith('content/blog/') && matter(source).data.status === 'draft';
    // the services page's own title and description show only in search results and link previews
    const extracted = extractContent(file, source).map(({ top, ...r }) => (
      place.surface === 'services' && top && ['page-title', 'description'].includes(r.kind) ? { ...r, searchOnly: true } : r));
    push(file, draft ? { ...place, surface: 'blog-drafts' } : place, extracted, source, draft ? { draft: true } : {});
  }

  const code = CODE_ROOTS.flatMap((root) => listFiles(root, (f) => /\.tsx?$/.test(f) && !CODE_SKIP.some((re) => re.test(f))));
  for (const file of code) {
    const source = readFileSync(join(ROOT, file), 'utf8');
    push(file, codePlace(file), extractCode(file, source), source);
  }

  const order = (s) => { const i = SURFACES.indexOf(s); return i < 0 ? SURFACES.length : i; };
  rows.sort((a, b) => order(a.surface) - order(b.surface) || a.file.localeCompare(b.file) || a.line - b.line);
  const counters = {};
  for (const row of rows) {
    counters[row.surface] = (counters[row.surface] ?? 0) + 1;
    row.id = `${row.surface}-${String(counters[row.surface]).padStart(3, '0')}`;
    row.words = wordCount(row.text);
  }
  return rows;
}

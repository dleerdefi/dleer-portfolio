// The facts in the copy: every number, date and name, per page (docs/COPY_REVIEW.md, phase 5,
// "No fact lost"). facts.tsv is written once, before any rewrite; `check` then confirms that
// each fact is still on its page, unless its status column says David approved dropping it.
// Claims with no number or name in them ("nothing is sent on its own") are judgment calls: the
// audit (phase 3) lists them and the blind review reads them.
import { sentences } from './text.mjs';

const NUMBER = /(?<![\p{L}\p{N}.\-/])\$?\d[\d,]*(?:\.\d+)?(?:\s?(?:%|×|x\b|[KMB]\b|k\b|million\b|billion\b))?\+?/gu;
const MONTH = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const DATE = new RegExp(`\\b${MONTH}\\.?\\s+(?:\\d{1,2}(?:,\\s*\\d{4})?|\\d{4})\\b|\\b\\d{4}-\\d{2}-\\d{2}\\b`, 'g');
/** Words inside one name ("Bank of America", "Management & Engineering"); "and" joins two names */
const CONNECTORS = new Set(['of', 'for', 'the', '&', 'de', 'la', 'du', 'on']);
const TITLES = /^(?:St|Mt|Dr|Mr|Mrs|Ms|Jr|Sr)\.$/;
const NOT_NAMES = new Set(['I', "I'm", "I've", "I'll", "I'd", 'AI', 'OK', 'A', 'An', 'The', 'And', 'Or', 'But', 'If', 'So', 'No', 'Yes']);
/** Kinds whose capitals are title case, not names */
const TITLE_CASE = new Set(['heading', 'page-title', 'label', 'option', 'field-label', 'aria', 'tooltip']);

const strip = (w) => w.replace(/^[("'“‘*_[]+|[)"'”’*_\].,;:!?]+$/g, '').replace(/['’]s$/, '');
const isAcronym = (w) => /^[\p{Lu}][\p{Lu}\p{N}.\-/]+$/u.test(w) && /\p{Lu}.*\p{Lu}/u.test(w);
const hasInnerCapital = (w) => /^\p{L}+\p{Lu}/u.test(w) && /\p{Ll}/u.test(w);
const isCapitalized = (w) => /^\p{Lu}/u.test(w);

/**
 * Names in a text: runs of capitalized words, acronyms and brand spellings. A capital that opens a
 * sentence counts only when the word is in `known` (a name seen mid-sentence elsewhere).
 */
export function names(text, known = new Set()) {
  const found = [];
  for (const sentence of sentences(text)) {
    const tokens = sentence.split(/\s+/);
    let run = [];
    const flush = () => {
      while (run.length && CONNECTORS.has(run[run.length - 1])) run.pop();
      const name = run.join(' ');
      if (name && !NOT_NAMES.has(name)) found.push(name);
      run = [];
    };
    tokens.forEach((raw, i) => {
      const w = strip(raw);
      if (/^[("'“‘[]/.test(raw) && run.length) flush(); // "Claude Code (Anthropic)" is two names
      const opens = i === 0 || /[:—]$/.test(tokens[i - 1] ?? '');
      const strong = w && (isAcronym(w) || hasInnerCapital(w) || (isCapitalized(w) && (!opens || known.has(w))));
      const glue = run.length > 0 && (CONNECTORS.has(w) || /^\d[\d.]*$/.test(w));
      if (TITLES.test(raw) && i < tokens.length - 1) { run.push(raw); return; } // "St. Michael"
      if (strong && !NOT_NAMES.has(w)) run.push(w);
      else if (glue) run.push(w);
      else flush();
      if (/[.,;:!?)"”’]$/.test(raw) && run.length) flush();
    });
    flush();
  }
  return found;
}

export function numbers(text) {
  return [...text.matchAll(NUMBER)].map((m) => m[0].trim().replace(/,+$/, '')).filter((n) => /\d/.test(n));
}

export function dates(text) {
  return [...text.matchAll(DATE)].map((m) => m[0]);
}

/** One row per (page, fact): { id, page, kind, fact, count, location, context, status } */
export function extractFacts(rows) {
  const facts = new Map();
  const add = (row, kind, fact, text) => {
    const key = `${row.page}\u0000${fact}`;
    const existing = facts.get(key);
    if (existing) { existing.count += 1; return; }
    const at = Math.max(0, text.indexOf(fact));
    const context = text.slice(Math.max(0, at - 40), at + fact.length + 40).trim();
    facts.set(key, { page: row.page, kind, fact, count: 1, location: row.location, context, status: '' });
  };
  const texts = rows.map((row) => {
    const text = row.text.replace(/`[^`]*`/g, ' ').replace(/\{…\}/g, ' ').replace(/\s+/g, ' ');
    const dated = dates(text);
    return { row, text, dated, undated: dated.reduce((t, d) => t.replace(d, ' '), text) };
  });
  const prose = texts.filter(({ row }) => row.kind !== 'tag' && !TITLE_CASE.has(row.kind));
  // a capitalized word the copy never writes in lowercase ("Seattle", not "In" or "Every")
  const lower = new Set(texts.flatMap(({ text }) => text.split(/\s+/).map(strip)).filter((w) => w && w === w.toLowerCase()));
  const known = new Set(prose.flatMap(({ undated }) => names(undated)).flatMap((n) => n.split(' '))
    .filter((w) => isCapitalized(w) && !lower.has(w.toLowerCase())));
  for (const { row, text, dated, undated } of texts) {
    for (const d of dated) add(row, 'date', d, text);
    for (const n of numbers(undated)) add(row, 'number', n, text);
    // a tag, and the Railway title and location, are a fact whole
    if (row.kind === 'tag' || (row.location.startsWith('railway:') && row.kind === 'text')) add(row, 'name', row.text, text);
    else if (!TITLE_CASE.has(row.kind)) {
      for (const n of names(undated, known)) {
        // a run joined across an apostrophe or a bracket ("Anthropic's PDF") is kept word by word,
        // so that every fact is a literal substring of its page
        const parts = text.includes(n) ? [n] : n.split(' ').filter((w) => !CONNECTORS.has(w) && !/^\d/.test(w));
        for (const part of parts) add(row, 'name', part, text);
      }
    }
  }
  return [...facts.values()].map((f, i) => ({ id: `F${String(i + 1).padStart(4, '0')}`, ...f }));
}

/** The facts no longer on their page, leaving out those marked dropped with approval */
export function missingFacts(baseline, rows) {
  const byPage = new Map();
  for (const row of rows) byPage.set(row.page, `${byPage.get(row.page) ?? ''}\n${row.text}`);
  return baseline.filter((f) => !/^dropped/i.test(f.status ?? '') && !(byPage.get(f.page) ?? '').includes(f.fact));
}

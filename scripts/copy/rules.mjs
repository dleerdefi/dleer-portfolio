// The script-checked writing rules (docs/VOICE.md, docs/COPY_REVIEW.md "Checked by script"),
// run over the inventory's rows. Each problem: { rule, id, location, surface, page, message, info? }.
// An exception is a comment on the string's line or the line above: `copy-lint-ignore 3: reason`.
import { grade, measure, normalizeSentence, plain, prose, sentences, words } from './text.mjs';
import { PLAIN_PAGES } from './surfaces.mjs';

export const RULES = {
  1: 'Sentence length', 2: 'Paragraph length', 3: 'Filler and hype', 4: 'Names', 5: 'Repetition',
  6: 'Headings', 7: 'Buttons and link labels', 8: 'Page titles and meta descriptions', 9: 'Image alt text',
  10: 'Reading grade',
};

export const PROSE_KINDS = new Set(['paragraph', 'list-item', 'text', 'description', 'message']);

const FILLER = [
  'just', 'simply', 'really', 'very', 'actually', 'basically', 'leverag(?:e|es|ed|ing)', 'utiliz(?:e|es|ed|ing)',
  'seamless(?:ly)?', 'robust(?:ly|ness)?', 'cutting-edge', 'state-of-the-art', 'powerful(?:ly)?', 'innovative',
  'revolutioni[sz](?:e|es|ed|ing)', 'game-changers?', 'unlock(?:s|ed|ing)?', 'supercharg(?:e|es|ed|ing)',
  'empower(?:s|ed|ing)?', 'world-class', 'next-generation', 'in order to', "it[’']s important to note",
  'the fact that', 'a variety of',
].map((w) => new RegExp(`(?<![\\p{L}-])${w}(?![\\p{L}-])`, 'giu'));

const LIMITS = { sentence: 30, average: 18, paragraph: 3, heading: 6, label: 4, title: 60, description: 160, alt: 125 };

/** Problems that one row has on its own */
function rowProblems(row) {
  const out = [];
  const text = prose(row.text);
  const say = (rule, message) => out.push({ rule, message });

  if (PROSE_KINDS.has(row.kind)) {
    const ss = sentences(text);
    for (const s of ss) {
      const n = words(s).length;
      if (n > LIMITS.sentence) say(1, `a ${n}-word sentence (limit ${LIMITS.sentence}): "${s.slice(0, 60)}…"`);
    }
    if (ss.length > LIMITS.paragraph) say(2, `${ss.length} sentences (limit ${LIMITS.paragraph})`);
  }
  if (row.kind !== 'tag') {
    const bare = plain(row.text);
    for (const re of FILLER) for (const m of bare.matchAll(re)) say(3, `"${m[0]}"`);
    for (const m of bare.matchAll(/\bagent[\s-]?cm\b/gi)) if (m[0] !== 'AgentCM') say(4, `"${m[0]}" is spelled AgentCM`);
    for (const m of bare.matchAll(/\bclaude[\s-]?code\b/gi)) if (m[0] !== 'Claude Code') say(4, `"${m[0]}" is spelled Claude Code`);
    for (const m of bare.matchAll(/\bdleer\.ai\b/gi)) if (m[0] !== 'dleer.ai') say(4, `"${m[0]}" is spelled dleer.ai`);
  }
  const n = words(text).length;
  if (row.kind === 'heading' && n > LIMITS.heading) say(6, `${n} words (limit ${LIMITS.heading})`);
  if (row.kind === 'label' && n > LIMITS.label) say(7, `${n} words (limit ${LIMITS.label})`);
  if (row.kind === 'page-title' && row.text.length > LIMITS.title) say(8, `title of ${row.text.length} characters (limit ${LIMITS.title})`);
  if (row.kind === 'description' && row.text.length > LIMITS.description) say(8, `description of ${row.text.length} characters (limit ${LIMITS.description})`);
  if (row.kind === 'alt' && row.missingAlt) say(9, 'an image with no alt text');
  if (row.kind === 'alt' && row.text.length > LIMITS.alt) say(9, `alt text of ${row.text.length} characters (limit ${LIMITS.alt})`);
  return out;
}

/** Problems that need the whole page: average sentence length, repetition, first mentions, grade */
function pageProblems(page, rows) {
  const out = [];
  const say = (rule, row, message, info = false) => out.push({ rule, row, message, info });
  const proseRows = rows.filter((r) => PROSE_KINDS.has(r.kind));
  const totals = measure(proseRows.map((r) => r.text));
  if (totals.sentences >= 5 && totals.words / totals.sentences > LIMITS.average) {
    say(1, proseRows[0], `page average of ${(totals.words / totals.sentences).toFixed(1)} words a sentence (limit ${LIMITS.average})`);
  }
  if (page.startsWith('/') || page === 'README.md') {
    const seen = new Map();
    for (const row of rows) {
      // a button or link names its destination, so it repeats a heading by design
      if (['tag', 'option', 'label'].includes(row.kind) || row.searchOnly || row.metadata) continue;
      for (const s of sentences(prose(row.text))) {
        const key = normalizeSentence(s);
        if (key.split(' ').length < 4) continue;
        if (seen.has(key)) say(5, row, `repeats ${seen.get(key).location}: "${s.slice(0, 60)}"`);
        else seen.set(key, row);
      }
    }
  }
  const all = rows.filter((r) => r.kind !== 'tag');
  const firstOf = (re) => all.find((r) => re.test(plain(r.text)));
  const skills = firstOf(/Construction Skills/);
  if (skills && !/Construction Skills for Claude Code/.test(plain(skills.text))) {
    say(4, skills, 'first mention of Construction Skills on the page, before its full name');
  }
  const pe = firstOf(/\bPEs?\b/);
  if (pe) {
    const peIndex = all.indexOf(pe);
    const spelled = all.findIndex((r) => /project engineer/i.test(plain(r.text)));
    const sameRowFirst = spelled === peIndex && plain(pe.text).search(/project engineer/i) < plain(pe.text).search(/\bPEs?\b/);
    if (spelled < 0 || spelled > peIndex || (spelled === peIndex && !sameRowFirst)) say(4, pe, '"PE" before "project engineer" is spelled out');
  }
  const g = grade(totals);
  const target = PLAIN_PAGES.has(page) ? 9 : 12;
  if (g !== null && totals.sentences >= 3 && g > target) say(10, proseRows[0], `grade ${g.toFixed(1)} (target ${target})`, true);
  return out;
}

/** Every problem in the rows, exceptions applied */
export function lint(rows) {
  const problems = [];
  const push = (row, p) => {
    const ignored = row.ignore?.rules.has(p.rule);
    if (ignored && row.ignore.reason) return;
    problems.push({
      rule: p.rule, id: row.id, location: row.location, surface: row.surface, page: row.page,
      message: ignored ? `${p.message} (copy-lint-ignore needs a reason)` : p.message, info: Boolean(p.info),
    });
  };
  for (const row of rows) for (const p of rowProblems(row)) push(row, p);
  const pages = new Map();
  for (const row of rows) pages.set(row.page, [...(pages.get(row.page) ?? []), row]);
  for (const [page, pageRows] of pages) for (const p of pageProblems(page, pageRows)) push(p.row, p);
  return problems.sort((a, b) => a.id.localeCompare(b.id) || a.rule - b.rule);
}

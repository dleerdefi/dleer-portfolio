#!/usr/bin/env node
// The copy audit (docs/COPY_REVIEW.md, phase 3): docs/copy/audit.tsv, every string in the order
// visitors see it, with what a script can tell (the lint result, repeats on its page, the same
// sentence on other pages, words that go stale) and the three answers a reviewer gives:
// needed?, said elsewhere?, true today?, and a note.
//
//   node scripts/copy/audit.mjs --env <file>                    write audit.tsv, keeping the answers it already
//                                                               holds for strings whose place and text are unchanged
//   node scripts/copy/audit.mjs --env <file> --judgments <dir>  fill the answers from <dir>/*.tsv first
//                                                               (columns: id, needed, elsewhere, today, note)
//   ... --table                                                 also print the counts by surface (AUDIT.md)
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { collect, ROOT } from './collect.mjs';
import { lint } from './rules.mjs';
import { normalizeSentence, prose, sentences } from './text.mjs';

const SKIP_KINDS = new Set(['tag', 'option', 'table-cell', 'metric']);
const STALE = [
  [/\b(?:19|20)\d\d\b/, 'a year'],
  [/\b(?:coming soon|soon|upcoming|currently|right now|at the moment|latest|recently|in progress|beta|alpha|planned|roadmap)\b/i, 'a status'],
  [/\bthis (?:year|month|week|quarter)\b|\bnext (?:year|month|week|phase|release)\b/i, 'a relative date'],
  [/\b\d[\d,]*\+?\s+(?:projects|posts|skills|stars|forks|users|customers|clients|teams|engineers|sheets|pages|hosts|GPUs|nodes|followers|views|years|months|tests|evals)\b/i, 'a count'],
  [/\b(?:v\d+(?:\.\d+)*|\d+\.\d+(?:\.\d+)?)\b/, 'a version'],
];

const args = process.argv.slice(2);
const value = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };

/** Word sets (words over two letters) of a row's sentences with five or more of them, for near-repeat checks */
function sentenceSets(row) {
  return sentences(prose(row.text))
    .map((s) => normalizeSentence(s).split(' ').filter((w) => w.length > 2))
    .filter((ws) => ws.length >= 5)
    .map((ws) => new Set(ws));
}

const similar = (a, b) => {
  let shared = 0;
  for (const w of a) if (b.has(w)) shared += 1;
  return shared / (a.size + b.size - shared) >= 0.6;
};

function repeats(rows) {
  const sets = rows.map((r) => (SKIP_KINDS.has(r.kind) || r.searchOnly || r.metadata ? [] : sentenceSets(r)));
  const onPage = rows.map(() => new Set());
  const otherPages = rows.map(() => new Set());
  for (let i = 0; i < rows.length; i += 1) {
    if (!sets[i].length) continue;
    for (let j = i + 1; j < rows.length; j += 1) {
      if (!sets[j].length || !sets[i].some((a) => sets[j].some((b) => similar(a, b)))) continue;
      if (rows[i].page === rows[j].page) {
        onPage[i].add(rows[j].id);
        onPage[j].add(rows[i].id);
      } else {
        otherPages[i].add(rows[j].page);
        otherPages[j].add(rows[i].page);
      }
    }
  }
  return rows.map((_, i) => ({ onPage: [...onPage[i]], otherPages: [...otherPages[i]] }));
}

const readTsv = (file) => {
  const [head, ...lines] = readFileSync(file, 'utf8').trim().split('\n');
  const keys = head.split('\t');
  return lines.map((line) => Object.fromEntries(line.split('\t').map((v, i) => [keys[i], v.trim()])));
};

/** Answers by id from <dir>/*.tsv, then by place and text from the audit.tsv already written */
function judgments(dir, auditFile) {
  const byId = new Map();
  const byText = new Map();
  if (dir && existsSync(dir)) {
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.tsv')).sort()) {
      for (const r of readTsv(join(dir, file))) if (r.id) byId.set(r.id, r);
    }
  }
  if (existsSync(auditFile)) for (const r of readTsv(auditFile)) if (r.needed) byText.set(`${r.location}\t${r.text}`, r);
  return (row) => byId.get(row.id) ?? byText.get(`${row.location}\t${row.text}`) ?? {};
}

const rows = collect({ envFile: value('--env') });
const found = new Map();
for (const p of lint(rows)) found.set(p.id, [...(found.get(p.id) ?? []), `${p.rule}${p.info ? '(info)' : ''}: ${p.message}`]);
const reps = repeats(rows);
const AUDIT = join(ROOT, 'docs', 'copy', 'audit.tsv');
const answerFor = judgments(value('--judgments'), AUDIT);

const COLUMNS = ['id', 'location', 'surface', 'page', 'reader', 'kind', 'words', 'lint', 'repeats', 'other_pages', 'stale', 'needed', 'elsewhere', 'today', 'note', 'text'];
const records = rows.map((row, i) => {
  const a = answerFor(row);
  return {
    ...row,
    lint: (found.get(row.id) ?? []).join(' | '),
    repeats: reps[i].onPage.join(' '),
    other_pages: reps[i].otherPages.join(' '),
    stale: STALE.filter(([re]) => re.test(prose(row.text))).map(([, why]) => why).join(', '),
    needed: a.needed ?? '', elsewhere: a.elsewhere ?? '', today: a.today ?? '', note: a.note ?? '',
  };
});
const cell = (v) => String(v ?? '').replace(/[\t\n]/g, ' ');
writeFileSync(AUDIT, `${[COLUMNS.join('\t'), ...records.map((r) => COLUMNS.map((c) => cell(r[c])).join('\t'))].join('\n')}\n`);

if (args.includes('--table')) {
  const SURFACE_ORDER = [...new Set(records.map((r) => r.surface))];
  const count = (rs, test) => rs.filter(test).length;
  console.log('| Surface | Strings | Lint findings | Cut | Shorten | Merge | Move | Said twice | Not true today | To confirm |');
  console.log('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const surface of SURFACE_ORDER) {
    const rs = records.filter((r) => r.surface === surface);
    console.log(`| ${surface} | ${rs.length} | ${count(rs, (r) => r.lint && !/^10\(info\)/.test(r.lint))} | ${['cut', 'shorten', 'merge', 'move'].map((n) => count(rs, (r) => r.needed === n)).join(' | ')} | `
      + `${count(rs, (r) => r.elsewhere.startsWith('yes'))} | ${count(rs, (r) => r.today.startsWith('no'))} | ${count(rs, (r) => r.today.startsWith('check'))} |`);
  }
}

const missing = records.filter((r) => !r.needed).length;
console.log(`Wrote docs/copy/audit.tsv: ${records.length} strings, ${found.size} with lint findings, `
  + `${records.filter((r) => r.repeats).length} repeated on their page, ${records.filter((r) => r.other_pages).length} also on other pages, `
  + `${records.filter((r) => r.stale).length} with words that go stale; ${missing} still need answers.`);

#!/usr/bin/env node
// The copy lint (docs/COPY_REVIEW.md, phase 2; the rules are in docs/VOICE.md). It reports and
// exits 0 until the rewrite (phase 4) is done; then `npm test` runs it with --strict, and any
// finding but a reading grade fails the build.
//
//   node scripts/copy/lint.mjs                  every finding, by surface
//   node scripts/copy/lint.mjs --summary        counts by rule (what npm test prints)
//   node scripts/copy/lint.mjs --files a,b      only findings in these files (a phase 4 PR's)
//   node scripts/copy/lint.mjs --strict         exit 1 on any finding but rule 10
//   node scripts/copy/lint.mjs --env <file>     the Railway values (default .env.local)
import { collect } from './collect.mjs';
import { RULES, lint } from './rules.mjs';
import { SURFACES } from './surfaces.mjs';

const args = process.argv.slice(2);
const value = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const files = value('--files')?.split(',').map((f) => f.trim()).filter(Boolean);

let problems = lint(collect({ envFile: value('--env') }));
if (files) problems = problems.filter((p) => files.some((f) => p.location.startsWith(`${f}:`) || p.location === f));
const failing = problems.filter((p) => !p.info);

if (args.includes('--summary')) {
  const counts = Object.keys(RULES).map((r) => [r, problems.filter((p) => p.rule === Number(r)).length]).filter(([, n]) => n);
  console.log(`copy lint: ${failing.length} findings${problems.length > failing.length ? `, ${problems.length - failing.length} reading grades over target` : ''} (report only; \`node scripts/copy/lint.mjs\` lists them)`);
  console.log(counts.map(([r, n]) => `  ${r}. ${RULES[r]}: ${n}`).join('\n'));
} else {
  for (const surface of SURFACES) {
    const here = problems.filter((p) => p.surface === surface);
    if (!here.length) continue;
    console.log(`\n## ${surface} (${here.length})`);
    for (const p of here) console.log(`${p.location}  [${p.rule}${p.info ? ', info' : ''}] ${RULES[p.rule]}: ${p.message}`);
  }
  console.log(`\n${failing.length} findings, ${problems.length - failing.length} reading grades over target`);
}
if (args.includes('--strict') && failing.length) process.exitCode = 1;

# dleer.ai Copy Review Prompt

Dec 3, 2026 · David Leer

## How to use this prompt

**For David:** run this after PRs C and D of the construction funnel spec have merged, so the review covers the final pages and doesn't collide with open branches. Export this doc as Markdown, save it as `docs/COPY_REVIEW.md` in the portfolio repo, and tell the Claude Code session: *"Read docs/COPY_REVIEW.md and start phase 1."* Everything below is written to that session.

**For Claude Code:** your job is to review every word a visitor can see on dleer.ai (pages, blog posts, project pages, buttons, labels, alt text, error messages, emails, feeds, metadata, social cards) and rewrite it so each word helps a visitor understand who David is, trust him, or take the next step. Anything that does none of those goes. Verbosity is the main problem, so your default fix is to cut.

No one can prove prose is optimal. What you can prove is this, for every change: it is shorter or clearer by a measure, it keeps every fact, it follows written rules a script checks, and a reviewer who never saw the old text finds nothing to fix. Phase 5 defines those checks; a change that fails any of them doesn't ship.

## What the site must say

**The core message:** David integrates AI with construction management. Every page supports it. Copy that doesn't (for example the ConsumerFi-era project pages) stays, but gets shorter and sits lower.

**Readers, in priority order.** Give each page one primary reader and write for that reader.

| Reader | Arrives from | Needs to see |
| --- | --- | --- |
| Construction practitioners: project engineers, PMs, VDC staff | GitHub READMEs, YouTube tutorials | What the tools do, proof they work on real documents, how to start |
| Construction buyers: operations leaders, owners | A practitioner's referral, LinkedIn, `/construction` | Who David is, what they get, how it's priced (a fixed price per proposal; no prices on the site), why it's safe |
| Technical peers and employers: developers, AI companies | GitHub, the blog, the lab | Depth of thinking, judgment, what David has built |

**The approved about-me** (David signed off on 2026-12-03). Use it as the baseline for the home page; propose changes only if they pass phase 5.

> **Hi, I'm David Leer**
> I integrate AI with construction management. I started as a commercial construction project engineer, managing $63M in scope and leading 12+ engineers on a hospital campus build. In 2021 I moved into software as a founder and CEO, raising capital and leading product development, then became Chief Product Officer at a consumer AI startup. I've built with AI coding tools since ChatGPT's first release.
> *Founder & Software Engineer · Seattle, WA*

**Facts the copy may use.** A claim that isn't here or already on the site needs David's OK. Never invent a number, client, result or testimonial.

| Fact | Source |
| --- | --- |
| Commercial construction project engineer: $63M in scope, led 12+ engineers on a hospital campus build | The site today |
| That campus was the $548M St. Michael Medical Center in Silverdale, WA | The post "Building Software Like a Builder" |
| Degree in Construction Management & Engineering | David |
| Moved into software in 2021: founder and CEO, raised capital, led product development | David |
| Chief Product Officer at a consumer AI startup (ConsumerFi) | David |
| Building with AI coding tools since ChatGPT's first release | David |
| AgentCM: open source under the AGPL-3.0, commercial licenses available | The AgentCM page, `/construction` |
| Construction Skills for Claude Code: 14 skills, MIT license, evals on the public Sanibel Fire and Rescue Station 172 bid set | The Construction Skills page |
| Based in Seattle, WA | The site today |

**One name for each thing:** AgentCM; Construction Skills for Claude Code ("Construction Skills" after the first mention); Claude Code; project engineer (spell it out before "PE"); dleer.ai in lowercase.

## The writing rules

These seed `docs/VOICE.md` (phase 2). The first set is mechanical, so a script enforces it; the second set needs judgment, so the blind reviewer checks it.

**Checked by script**

| # | Rule | Limit |
| --- | --- | --- |
| 1 | Sentence length | Page average 18 words or fewer; no sentence over 30 |
| 2 | Paragraph length | 3 sentences or fewer |
| 3 | Filler and hype | None of: just, simply, really, very, actually, basically, leverage, utilize, seamless, robust, cutting-edge, state-of-the-art, powerful, innovative, revolutionize, game-changer, unlock, supercharge, empower, world-class, next-generation, "in order to", "it's important to note", "the fact that", "a variety of" |
| 4 | Names | Spelled as in "One name for each thing" |
| 5 | Repetition | No sentence appears twice on one page |
| 6 | Headings | 6 words or fewer |
| 7 | Buttons and link labels | 4 words or fewer; a verb or the destination's name |
| 8 | Page titles and meta descriptions | Titles 60 characters or fewer; descriptions 160 or fewer, no minimum (a project's or post's summary is also its card text) |
| 9 | Image alt text | Present on every image; 125 characters or fewer |
| 10 | Reading grade (reported, not enforced) | Flesch-Kincaid grade 9 or lower on the home page, `/construction`, AgentCM and Construction Skills; 12 or lower elsewhere |

Allow an exception only with a comment in the file saying why (a quoted name, a code block, a product term).

**Checked by the reviewer**

- **Lead with the point.** The first sentence of every page and section says the most important thing.
- **Say it once.** No first sentence that restates its heading, no claim repeated on a page, no closing summary that repeats the page.
- **Specifics over adjectives.** Numbers, names and outcomes instead of praise.
- **The reader's words.** Construction-facing pages use construction words (drawings, specs, submittals, RFIs) and define any software term on first use. Technical pages can be technical.
- **True today.** No passed dates, stale statuses, old counts or "coming soon" that already came.
- **One next step.** Each page's copy ends with one call to action, not three. Links a component draws (a project page's link row and next project) don't count.
- **Useful microcopy.** Errors say what happened and what to do; empty states say what will appear there.
- **David's voice.** First person, direct, practical, a builder talking. No corporate tone, no hype.

## The process

Five phases. Phases 1 to 3 change no visible text. Stop at each checkpoint and wait for David.

### Phase 1: inventory

Find every visible word. Write `scripts/copy/inventory.mjs` (no new runtime dependencies), which produces `docs/copy/inventory.tsv` with one row per string: id, location (`file:line`, or URL for text set in Railway), surface, primary reader, word count, text. Phase 5 reruns the same script, so before and after are measured the same way.

| Where text lives | Notes |
| --- | --- |
| Railway variables (hero, title, SEO) | Not in the repo. A cloud session can't reach dleer.ai, so ask David to paste the current values |
| `config/portfolio.config.ts` | Template defaults plus a few static strings. Defaults serve other template users, so make them short and generic, never David-specific |
| `content/services/construction.mdx` | The `/construction` page |
| `content/projects/*/index.mdx` | 13 pages, about 3,100 words |
| `content/blog/*/index.mdx` | 4 posts, about 4,850 words, plus the 2 new posts |
| `app/**`, `components/**` | JSX text, `aria-label`, `title`, `alt`, `placeholder`, metadata descriptions: roughly 170 strings |
| `app/rss.xml/route.ts`, `app/feed.json/route.ts` | Feed descriptions |
| `lib/og/`, `app/**/opengraph-image.tsx` | Social cards |
| `lib/forms/`, `app/api/contact/`, `app/api/inquiry/` | Form labels, error messages, both emails |
| `components/lab/**` | Lab labels and explanations |
| `README.md` | Not on the site, but the public repo's front page: about 2,370 words |

Save the totals per surface in `docs/copy/BASELINE.md`.

### Phase 2: voice guide and lint

- Write `docs/VOICE.md`, one page at most, from the two sections above.
- Write `scripts/copy/lint.mjs` to enforce the script-checked rules on the content files and the inventory's strings, and add it to `npm test`. It only reports until phase 4 ends, then it fails the build.
- **Checkpoint 1:** David approves `VOICE.md` and the baseline.

### Phase 3: audit

Write `docs/copy/AUDIT.md`, ordered by how many people see the text: first screen and social cards, then `/construction`, AgentCM and Construction Skills, then the other project pages, microcopy, blog, lab, README.

For every string, record the lint result and three answers:

1. **Needed?** Does the reader need it to understand, trust or act?
2. **Said elsewhere?** Is it repeated on the same page or screen?
3. **True today?** Is every date, status and count still current?

Also list problems that span pages: the same thing named two ways, the same claim on three pages, facts that disagree. Known so far:

- The RSS and JSON feed descriptions still say "software engineering, AI, and web development."
- Two fields in `config/portfolio.config.ts`, `homeDescription` and `currentFocus` ("Currently exploring new technologies and building innovative solutions."), are read by no page, so no visitor sees them. Remove them in the microcopy PR rather than rewrite them.
- Until David updates Railway, the live site shows the old ConsumerFi pitch and SEO text. The title stays "Founder & Software Engineer" (David, 2026-12-03).
- The Token Dynamics Simulator page (`content/projects/token-economy-simulator`) claims 10+ foundations and market makers, $300M+ in token economies, 95% accuracy on 30-day price ranges and $50M+ in launch failures prevented. David confirms each before a rewrite keeps it.

**Checkpoint 2:** David reviews the top ten findings and every fact you propose to drop.

### Phase 4: rewrite

One PR per group, in this order:

1. **First screen and metadata.** Home text, page titles, meta descriptions, social cards, feed descriptions. Give the Railway values as a block for David to paste.
2. **The construction pages.** `/construction`, AgentCM, Construction Skills.
3. **The other project pages.** Shorter. Keep what shows range: agents, security, the homelab.
4. **Microcopy.** Navigation, buttons, forms, errors, empty states, emails, the 404 page, the lab.
5. **Blog posts.** Once the posts are live, the two AgentCM drafts included. Show a redline first, one post at a time, and apply it only after David approves. Cut and clarify, but keep his stories, opinions, claims and voice. Titles may change; slugs never do.
6. **README.**

Every PR body has a change table (before, after, words saved, rule applied) and the inventory's new totals.

### Phase 5: prove it's better

Run these five checks on every PR in phase 4. A change that fails any of them doesn't ship.

1. **Measured.** Rerun the inventory script and report word count and reading grade per surface, before and after. Total visible words should go down; a surface that grows needs a stated reason (for example, a missing next step).
2. **No fact lost.** In phase 1, also build `docs/copy/facts.tsv`: every number, name, date, product and claim in the current text, with its location. After each rewrite, a script confirms each fact is still present, or marked as dropped with David's approval.
3. **Rules pass.** `scripts/copy/lint.mjs` reports nothing on the changed files.
4. **Blind review.** Start a fresh subagent that has never seen the old text or your reasoning. Give it only `docs/VOICE.md`, the reader table and the new text.
   - It reads as the page's primary reader and quotes every word that is unclear, repeated, unconvincing or off-voice.
   - For the home page and `/construction`, it first answers from the first screen alone: who is David, and what should I do next? The answers must match the core message.
   - Run a second blind reviewer as the buyer for those two pages.
   - Fix each point, or answer it in the PR body.
5. **Nothing breaks.** Check every changed page at 390 px (no overflow, buttons still fit), hold the Lighthouse budgets, keep every link working, and keep `npm run build`, `typecheck`, `lint` and `test` green.

When all six groups are merged, write `docs/copy/REPORT.md`: for each surface, words and reading grade before and after, the facts dropped with approval, and open questions. Then switch the lint from reporting to failing the build, so new copy has to meet the same rules.

**Cleanup for template users** (the last PR, after David reads the report). This repo is a public template, so David-specific working files go once the review is done:

- Remove `docs/COPY_REVIEW.md` and `docs/copy/` (inventory, facts, baseline, report); the report's numbers go in that PR's body.
- Make `docs/VOICE.md` generic (the rules, without David's message, readers or product names), or remove it.
- Decide with David whether `scripts/copy/` stays as a tool for template users. If it stays, move its site-specific lists (the plain-language pages, the construction projects and readers in `surfaces.mjs`) into one small config, keep its tests free of David's facts, and keep `npm test` from failing on a fork's own copy: strict only when that config says so. If it goes, drop it from `npm test` and `package.json`.
- Update the CLAUDE.md "Copy" section to match.

## Boundaries

- **No invented facts.** No new numbers, clients, results, quotes or testimonials. If a sentence needs a fact you don't have, ask.
- **Words, not design.** Don't change layout, components, the rice or behavior, except a small fix when a new string no longer fits.
- **URLs and slugs stay.** GitHub, YouTube and search engines link to them.
- **Exact terms stay exact.** Commands, skill names, file paths, code and product names in the content are not prose; leave them as they are.
- **No settings changes.** Railway, Cloudflare and DNS are David's; propose values in the PR.
- **First-person stories need approval.** Blog posts and the about-me get a redline before any edit.
- **Licensing words keep their meaning.** Shorten them if you can, and flag every change for David.
- **Template defaults stay generic.** David's words go in `content/` and Railway, not in `config/portfolio.config.ts`.
- **Text only in these PRs.** No refactors or unrelated fixes; note those in the report instead.
- **When in doubt, cut.** If a cut would lose a fact, ask instead.

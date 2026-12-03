# Copy audit

Phase 3 of [the copy review](../COPY_REVIEW.md), 2026-12-03. It changes no visible text. Checkpoint 2:
David reads the top ten and approves or rejects each fact proposed for dropping.

**David's decisions so far (Checkpoint 2):**

- The hard-coded `[DLEER]` in the polybar stays.
- The hard-coded electricity rate in `COST_NOTE` stays.
- **The lab.** Visitors read "honeypot". Counts say "events"; "attacks" only where it is true.
- **The contact form's success message.** "Thanks. I'll reply within one business day." It makes
  the same promise as `/construction`.
- **The README.**
  - dleer-homelab stays private: drop the links, and keep the description and the photo.
  - The account is "X" everywhere.
  - Local images are the default; the CDN is optional.
  - The site runs on Railway; Vercel goes.
- **The blog.**
  - The CPO line moves to the past tense.
  - The founder story stays, with its numbers.
  - The 2025 tables get an "as of" label. What was wrong when the post went up is corrected: the
    M4 Ultra, Mixtral, 70B on 32 GB, and 180B against 400B.
  - The prepper post stays at its URL.
  - The narration goes: the four MP3s leave `public/audio/blog/` in the blog PR. On dleer.ai the
    player reads them from the CDN, so they also have to leave the R2 bucket (David).
- **The first screen (Railway values, approved 2026-12-03).**
  - `NEXT_PUBLIC_TITLE`: "Founder & Software Engineer". Kept after group 1's blind reviewers asked
    "founder of what?" (2026-12-03).
  - `NEXT_PUBLIC_BIO_SUMMARY`: "I started my career as a construction project engineer, managing $63M
    of scope on a hospital campus. I then moved into software as a founder and CEO, and later became
    Chief Product Officer at a consumer AI startup. Now I build open-source AI tools that read
    drawing sets and specs, and help construction teams put them to work."
  - `NEXT_PUBLIC_SEO_TITLE`: "David Leer | AI for construction management".
  - `NEXT_PUBLIC_SEO_DESCRIPTION`: "Former construction project engineer, now building open-source AI
    tools that read drawings, specs and submittals. See the projects, or work with me."
- **Every fact proposed for dropping** in the table below is approved for dropping (2026-12-03).
  The rewrite PR that removes a fact marks it `dropped (approved 2026-12-03)` in `facts.tsv`.
- **The project numbers** (David's answers, 2026-12-03; group 3 writes them in). Today's numbers
  stand, and where David gave no year, the sentence goes without one.
  - agent-state-machine: no numbers. The tools and the examples are named without a count, and
    the state-transition timing goes.
  - consumer-score-engine: in 2025.
  - homelab: "about 1.5 KB" (measured). CI runs on the R720xd. No project runs local models on the
    R730, so that clause goes.
  - llm-security-auditor: no numbers, and as few words as will do. The attack counts, success
    rates, timings and setup times go.
  - peak-ai-agent-stack: 18,000+ messages, in 2025.
  - play-to-airdrop: over 36,000 people took part, in 2025. The page's "50K+" is wrong.
  - rin-streams: no batch length was given, so "30-second" goes. It is no longer in active
    development, so its "development" chip goes with the ended-project status (below).
  - rinai-multimodal-vtuber: "24/7" goes. In 2025 it streamed unattended for 3+ hours at a time.
  - token-economy-simulator: "$300M+ in token economies" is right. No years and no accuracy rate.
    The "10+ foundations" count was not confirmed, so it goes.
  - kinsu-savings: Kinsu is no longer live, so the kinsu.fi links come off and the page speaks in
    the past tense.
  - peak-ai-agent-stack and rinai-multimodal-vtuber: the live GitHub stars metric replaces the
    typed-in star counts.
- **The LICENSE file.** Yes: MIT for the code, plus a line that the posts, project write-ups,
  photos and audio are David's and forks replace them. It gets its own PR (licensing words: David
  reviews them there).
- **The launch.** The AgentCM posts and the GitHub link merge on December 4:
  [dleerdefi/dleer-portfolio#35](https://github.com/dleerdefi/dleer-portfolio/pull/35). The image
  boxes come out, and the setup-time sentences are cut until a measured time exists.

**How it was made.** `node scripts/copy/audit.mjs --env <file> --judgments <dir>` writes
[audit.tsv](audit.tsv): every string in the inventory (1,688), in the order visitors see it. For each
string the script records:

- what the lint found;
- whether the string is repeated on its page;
- whether the same sentence appears on other pages;
- any words that go stale (a year, a status, a count, a version).

Then each string got three answers, written by hand. Claude judged the first screen, the metadata,
`/construction` and the two construction projects. Five review agents judged the other surfaces, one
each. Every top-ten finding below was checked against the source.

**Reading audit.tsv.** Each answer column takes these values:

- `needed`: `yes`, `cut`, `shorten`, `merge` (into another string) or `move` (to another page or doc).
- `elsewhere`: `no`, or `yes:` with the ids that repeat it.
- `today`: `yes`, `no:` with what is wrong, or `check:` with what David confirms.

## Counts

"Lint findings" leaves out reading grades. "Said twice" counts strings whose `elsewhere` answer is yes.

| Surface | Strings | Lint findings | Cut | Shorten | Merge | Move | Said twice | Not true today | To confirm |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| home | 24 | 0 | 0 | 1 | 0 | 0 | 1 | 0 | 2 |
| metadata | 21 | 1 | 2 | 4 | 0 | 0 | 0 | 2 | 2 |
| services | 86 | 6 | 0 | 5 | 0 | 0 | 11 | 3 | 1 |
| construction-projects | 70 | 6 | 0 | 2 | 0 | 0 | 4 | 0 | 2 |
| projects | 189 | 7 | 38 | 29 | 3 | 5 | 61 | 1 | 34 |
| microcopy | 237 | 1 | 10 | 10 | 18 | 0 | 28 | 0 | 0 |
| blog | 447 | 41 | 33 | 71 | 4 | 0 | 123 | 8 | 74 |
| blog-drafts | 133 | 40 | 10 | 45 | 1 | 7 | 43 | 0 | 26 |
| lab | 242 | 4 | 0 | 3 | 0 | 1 | 15 | 1 | 3 |
| template-defaults | 18 | 1 | 2 | 1 | 0 | 0 | 0 | 0 | 0 |
| readme | 221 | 4 | 42 | 9 | 15 | 29 | 91 | 19 | 16 |

The lint reports 131 findings. By rule:

| Rule | Findings |
| --- | ---: |
| 1, sentence length | 29 |
| 2, paragraph length | 57 |
| 3, filler | 26 |
| 4, names | 1 |
| 6, headings | 4 |
| 7, labels | 7 |
| 8, titles and descriptions | 7 |

Eight pages read above their grade target. All eight are older project pages, between grade 12.5 and
15.9: Kinsu, the consumer score engine, the token simulator, play-to-airdrop, Rin Streams, Peak AI,
the RinAI VTuber and the agent state machine. None of the four grade-9 pages misses its target.

## Top ten

They are in the order visitors meet them.

1. **The home bio and title are not the ones approved.**
   - The live bio leaves out the approved about-me's 12+ engineers, the 2021 date and the AI-tools
     line. It says "later" twice, ends in the past and never says what David does now (home-020).
   - The spec keeps the title "Founder & Software Engineer"; the live value is "Founder & Engineer"
     (home-024). Beside a construction bio, "Engineer" alone can read as project engineer.
   - David chooses the target before phase 4 writes the Railway block.
2. **Search results and feeds still describe the old site.**
   - The home page's title, "David Leer | Portfolio", tells a searcher nothing (metadata-021). The
     approved value was "David Leer | AI for construction documents".
   - The description is 161 characters, one over the limit (metadata-020).
   - Both feeds describe "software engineering, AI, and web development" (metadata-006, -017).
3. **`/construction` promises tutorials it does not have.**
   - "Watch the tutorials" jumps to Writing, because there are no videos yet (services-028).
   - Two things are said twice: the 20-minute fit call (services-056, -058, -059) and "real, publicly
     posted bid sets" (services-031, -067).
   - Two FAQ answers run to four sentences (services-074, -076).
4. **The AgentCM launch is tomorrow, and the drafts are not ready for it.**
   - Six "Image to come" boxes remain in the two drafts.
   - Two `[Placeholder: …waitlist…]` lines offer a waitlist for software released as open source on
     the same day (blog-drafts-050, -133).
   - The AgentCM page still needs its GitHub link (construction-projects-001).
   - See [Launch day](#launch-day-2026-12-04).
5. **The project pages say things twice.** In all, 61 project strings repeat something on their page:
   - nine "Links:" lists, whose six "GitHub Repository →" and "Live Application →" lines repeat the
     link row at the top of the page (for example projects-010, -011, -092, -093);
   - nine "Overview" headings, which add nothing under the title;
   - eight first sentences that restate the summary.
6. **Project claims David has to confirm.** Thirty-four strings wait on him:
   - the token simulator's $300M+, 95% and "$50M+ in launch failures prevented" (projects-185,
     -186);
   - 18,000+ messages and 50K+ participants (projects-131, -144);
   - star counts typed into the text, which go stale (projects-131, -173);
   - four crypto-era offers with no way to ask: "case studies available", "proprietary software
     available for consulting engagements" (projects-026, -148, -188, -189).
7. **The contact forms fail the visitor at the worst moment.**
   - Some errors are jargon ("Rate limit exceeded") or point to a support desk that doesn't exist
     (microcopy-001 to -018).
   - The route sends Resend's own error text to the visitor.
   - The desktop and phone forms label their fields differently.
   - One mistyped email has four different messages (microcopy-173 to -176), and the validation hook
     holds each message twice (microcopy-181 to -188).
   - The success line doesn't say what happens next.
8. **The blog states facts that are out of date or wrong.** Eight are wrong today and 74 need
   checking:
   - The local-AI post names an M4 Ultra (Apple made none) and "Mistral 8x22B" (Mixtral). It runs
     a 70B model on a 32 GB card, which its own table rules out. It gives the same Mac 180B in one
     place and 400B in another (blog-379, -420, -331, -446).
   - The terminal-agents post lists Sonnet 4.5 and Opus 4.1 as current (blog-054).
   - The GEO post quotes 132% where the paper's abstract says up to 40% (blog-237). It calls
     training crawlers search crawlers (blog-250).
   - All four posts have narration that a redline will put out of step.
9. **The lab names one thing several ways.**
   - "honeypot" and "honeynet" (lab-028, -209, -211); "events" and "attacks" (lab-158, -163).
   - "the 24 h charts above" are below on phones (lab-083).
   - The two cost notes word the same thing two ways: "taxes" in one, "tax" in the other (lab-226,
     -227). The hard-coded rate stays (David).
10. **The README is out of date.** Nineteen of its strings are not true today:
    - versions and a module count are wrong (readme-003, -006, -180, -182: 17 stylesheets, not
      16);
    - the env table marks the Resend keys "Required", though the site runs without them
      (readme-046, -049, -052);
    - the CDN claims predate the pre-blurred wallpapers (readme-101, -184);
    - two linked specs describe files that are gone (readme-191, -192);
    - it links into dleer-homelab, which `docs/lab/HOMELAB_REFERENCE.md` calls private;
    - it quotes an MIT license, but the repo has no LICENSE file.

## Problems across pages

From the spec:

- **The feeds' descriptions.** Still true (metadata-006, -017). Fixed in the first rewrite PR.
- **`homeDescription` and `currentFocus`.** Still read by no page (template-defaults-008, -009).
  Removed in the microcopy PR.
- **The old ConsumerFi pitch on the live site.** Resolved: the live Railway values carry the
  construction pitch. The title differs from the spec (top ten, 1).
- **The token simulator's claims.** Each one waits for David (projects-185, -186).

Found in the audit:

- **One thing, two names.**
  - Writing and blog (microcopy-027, -029): the back link says Blog, the section says Writing.
  - X, Twitter/X and Twitter (microcopy-077, readme-071, -093, -219).
  - honeypot and honeynet; events and attacks.
  - globe, 3D map and threat map (lab-205).
  - Chief of Product and Chief Product Officer (blog-101 and the bio).
  - The "free 20-minute call" in the auto-reply is the page's "fit call" (microcopy-199, services-058).
- **Facts that disagree.**
  - The README says 16 CSS modules; the dleer-portfolio project page and CLAUDE.md say 17.
  - The local-AI post gives one Mac two limits.
- **The same claim on several pages.** The 4.5:1 contrast claim is on both the README and the
  dleer-portfolio project page. That is fine for two readers.
- **Back links and hints disagree.**
  - "← Back" goes home from the lab and to `/blog` from a post.
  - The lab's "esc closes" sits beside the "Esc back" of `/projects` and `/blog`.
- **One photo, two subjects.** `dleer-homelab.webp` is the prepper post's "AI server on my desk"
  and the homelab page's three PowerEdge servers.
- **A link that a rewrite would break.** The dleer-portfolio project page links to the README's
  `#-quick-start`. Dropping the emoji from that heading breaks the link.
- **Repeated post headers.**
  - Each post's summary shows under its title, then again as its first lines.
  - Each byline repeats the header's date, and the four bylines are written four ways.

## Facts proposed for dropping

David approves or rejects each one. A rejected fact stays and gets confirmed; an approved one is marked
dropped in `facts.tsv` by the rewrite PR that removes it.

| Id | Fact | Why drop it |
| --- | --- | --- |
| projects-186 | "$50M+ in launch failures prevented" | A counterfactual that is hard to back |
| projects-013 | "Discord community for support" | No link, and no one can act on it |
| projects-026, -148, -188, -189 | Case studies, consulting and licensing offers | Crypto-era offers with no way to ask; they pull against the construction message |
| projects-113 | "Kimi K2 57% better than Llama 3.3" | A 2025 comparison of superseded models. Keep it dated, or drop it |
| blog-058 | "90% fewer tokens" (Codex) | Held only on the simplest turns, as far as the reviewer knows |
| blog-082 to -084 | The NES emulator in 25 minutes, the 3,000-line refactor, the 50 papers | No source. Link them or drop them |
| blog-291, -442 | The "tech elite" with underground AI data centers; billionaires' bunkers | No source. Frame them as opinion or drop them |
| blog-299, -310, -312 | The child-dosing, surgery and antibiotic scenarios | Medical-safety risk in a post about trusting local AI |
| blog-093, -179, -286, -447 | The bylines and their dates | They repeat the header. Drop them all, or make all four match |
| readme-047 | Resend's free tier (100 a day, 3,000 a month) | A third party's pricing, which changes |
| readme-174 to -176 | Railway's "zero-config" and "intelligent caching" | False: `railway.toml` sets the start command and health check. The caching is not measured |
| readme-101, -184 | The CDN's speed claims | Pages now use local pre-blurred wallpapers |
| readme-191, -192 | Links to `CONTACT_FORM_SPEC.md` and `CDN_DEPLOYMENT_SPEC.md` | Both describe code that is gone |

The star counts typed into the text (projects-131, -173) are not dropped. The `stars` metric in each
page's frontmatter takes their place, read from GitHub daily.

## Questions for David

1. **The bio and title.** Which bio is the target: the live one, or the approved about-me with 12+
   engineers and 2021? And which title: "Founder & Engineer" or "Founder & Software Engineer"?
2. **The SEO title and description.** Should phase 4 use the approved values ("David Leer | AI for
   construction documents"; "drawings, specs and submittals")?
3. **The project claims in the table above.** Confirm or drop each:
   - the token simulator's numbers;
   - 18,000+ messages and 50K+ participants;
   - the RinAI framework's "6+ tools" and "sub-50ms" (projects-008);
   - the Discord.
4. **The blog.**
   - Is the Chief Product Officer role in the past (blog-101 says "Today")?
   - May the founder story's numbers be published (blog-107)?
   - Should the 2025 model tables be updated, or labelled "as of 2025"?
   - Should the prepper post stay up?
   - After a redline, should the narration be re-recorded, or the player removed from that post?
5. **The drafts' next step.** Each draft ends with a placeholder offering a waitlist, a walkthrough
   or a sample set. Which one? The audit suggests the AgentCM page.
6. **The lab.**
   - Which word do visitors get: honeypot or honeynet? (The rate stays hard-coded: David.)
7. **The contact form's success message.** What should it promise: a reply within one business day,
   as `/construction` does?
8. **The README.**
   - Is dleer-homelab public?
   - Should the repo get a LICENSE file, and should `content/` and the photos be MIT for forks?
     Licensing words keep their meaning, so David decides.
   - Is @dleer_defi still the X handle?
   - Is the CDN still the recommendation for production?
   - Was the site ever deployed on Vercel? The in-memory rate limit holds only within one instance.

## Launch day: 2026-12-04

- **The AgentCM page.** Add the `github` URL and links (construction-projects-001). The status
  becomes `production` by itself on the release date. Three statements become true that day: the
  AGPL line on `/construction` (services-030), the skills reading AgentCM's index
  (construction-projects-069) and the links to the posts (construction-projects-010, -011).
- **The two drafts.**
  - Replace the six "Image to come" boxes with their images, or remove them (blog-drafts-012,
    -023, -030, -066, -090, -127).
  - Replace the two waitlist placeholders with one next step (question 5).
  - Set `date` (both say 2026-12-03) and remove `status: draft`.

## Fixes that are not text

Each one goes in the report and needs its own PR. The rewrite PRs change text only.

- `app/api/contact/route.ts:183` sends Resend's `error.message` to the visitor. It should send only
  the fallback message.
- The contact route falls back to sending from `noreply@dleer.com`, a domain that is not the site's.
- `app/layout.tsx` sets no title template, so a subpage's tab reads "Projects" with no name after it.
- `hooks/useContactFormValidation.ts` writes each message twice, in `validateX` and in
  `validateField`.
- The Open Graph card cuts the template's default description at 110 characters
  (template-defaults-011).
- The repo has no LICENSE file.
- A project that has ended shows a "production" chip: Kinsu, which is no longer live, and the
  ConsumerFi-era projects. rin-streams, no longer in active development, shows "development". The schema has no status for it (`lib/content-schema.ts`).
- `/construction` puts the commercial licensing section between the questions and the form, so a
  buyer reads license terms just before the next step. Move it below the form
  (`components/services/ServicesView.tsx`).
- On a phone the home page's first screen shows no next step. At 390 x 844 the section rail
  (770 to 816 px) covered the "Work with me" button (748 to 795 px) with the old bio. The approved
  bio is 16 words longer and puts the button at 823 px, just below the screen. No bio short enough
  to keep the approved facts clears the rail, so the fix is in the layout: hide the rail while the
  first section is on screen, or lift the button. At 430 x 932 the button shows.

## For later groups, from group 1's blind reviews

Two blind reviewers (a buyer and a project engineer) read the home page's new text. Group 1 fixed
or answered what is its own; these points belong to the groups that own the text.

- **Group 2 (construction pages).**
  - The AgentCM card's audience line and summary say the same thing.
  - "navigate like a codebase" is a software comparison a construction reader won't follow.
  - "Claude Code" is not explained where a buyer first meets it.
  - A buyer still needs what they get, how it is priced, why it is safe, proof on a real
    project, and what happens on the click. `/construction` carries these; group 2 checks that
    it does.
- **Group 3 (other projects).** This Site's card says "made to be forked" after the audience line
  "a portfolio they can fork".
- **Group 4 (microcopy).**
  - The "production" status chip is a software word that tells a buyer nothing.
  - The lab card's "open telemetry →", "~/lab" and "3/3 hosts up" are jargon to a buyer, and
    "≈ $5.08/day now" is the only price on the first screen.
  - "work with me" shows three times on the desktop's first screen (top bar, contents, button),
    with "contact" beside it and no stated difference.
- **Group 5 (blog).** The feeds' description, "Posts on AI, agents and building software.", leaves
  out construction. It can name construction once the AgentCM posts are live (December 4).

## What changed in the tooling

To finish the audit, the inventory now also reads these strings (70 new rows, judged in the same
pass):

- `hooks/`;
- constants and maps named for copy (`COST_NOTE`, `LABEL`, `CATEGORY_MEANING`, `BEHAVIOR_LABEL`);
- the validation functions' messages;
- email subjects;
- sentences built in template literals (`${n} targets up`).

The baseline and the facts are regenerated with them, and every fact is still on its page.

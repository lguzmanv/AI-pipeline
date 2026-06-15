# Running the Pipeline

This file is the step-by-step run guide for any AI agent. Read it before anything else. It tells you what inputs are needed, how to run each stage, and how to produce the final deliverable.

For the full behavior reference — skill definitions, quality gates, PDR system, writing rules — read `AGENTS.md` and `PROCESS.md`.

---

## Prerequisites

- Node.js 18+
- Run `./setup.sh` once to install dependencies

---

## What you need from the user before starting

| Input | Required? | Notes |
|-------|-----------|-------|
| PRD | Required | Google Doc export, pasted text, or markdown file |
| Research | Optional | Interview transcripts, findings decks, usability studies |
| Meeting notes | Optional | Stakeholder conversations, async threads |
| Product name / slug | Required | Used for file naming. Example: `VaultTPM`, `TerraformCodeGen` |
| Pipeline mode | Optional | Default used unless specified. See modes below. |

---

## Pipeline modes

| Mode | What it produces | Use when |
|------|-----------------|----------|
| **Default** (no flag) | Feature Brief + Showcase (recommended only) + Alternatives tab | Most runs |
| `--showcase-only` | Showcase + Alternatives tab only. No Feature Brief. | Speed run — visual output fast |
| `--reasoning-only` | PRD → synthesis → strategy → journey map → solutions doc | Early alignment, no design output needed |
| `--reasoning-plus` | Everything above + PDR chain + Feature Brief | Spec is the deliverable, not wireframes |

Stackable flags:
- `--with-rigor` — adds recommendation defense, principles filter at PDR-001, DQA criteria at PDR-004
- `--with-full-pdrs` — adds PDR-002 (Scenario) and PDR-003 (JourneyMap) between Architecture and WireframePlan
- `--with-evals` — runs content-design → DQA → design-principles after wireframes
- `--with-alt-mocks` — generates visual alt wireframes (A+C) alongside the showcase
- `--with-case-study` — generates a stakeholder deck (most token-intensive, opt-in only)
- `--with-ai-ml-lens` — adds a third innovation lens (AI/ML-Enabled) to solution generation
- `--all-alts` — generates all four alternatives (A, B, C, D) instead of default A+C

---

## Stage sequence

Each stage reads one or more upstream artifacts and writes one output file. Read the referenced template or skill file — it contains the full instructions for that stage.

### Stage 0 (optional): Notes intake

**When to run:** User has meeting recordings, async threads, or stakeholder conversations to process first.

**Load:** `templates/notes-intake.template.md`

**Output:** `output/PROCESS ARTIFACTS/00.notes/{NNN}.{YY}.{MM}.{DD}.{Slug}-Notes.md`

---

### Stage 1: PRD intake

**Load:** `templates/prd-intake.template.md`

**Output:** `output/PROCESS ARTIFACTS/01.prd/{NNN}.{YY}.{MM}.{DD}.{Slug}-PRD.md`

**Quality gate:** All stated requirements appear in `## Requirements`. Success metrics are explicit. Raw PRD preserved verbatim under `## Raw PRD`.

---

### Stage 2: Research intake

**When to run:** User has provided research. Skip if no research exists — the pipeline handles no-research runs by falling back to CUJs.

**Load:** `templates/research-intake.template.md`

**Output:** `output/PROCESS ARTIFACTS/02.research/{NNN}.{YY}.{MM}.{DD}.{Slug}-Research.md`

**Quality gate:** Every finding traces to a specific source quote or data point. Raw source preserved verbatim under `## Raw Source`.

---

### Stage 3: Synthesis

**Depends on:** Stage 1 (PRD) + Stage 2 (Research, if available)

**Load:** `templates/synthesis.template.md`

**What to do:** Cross-reference PRD requirements against research findings. Surface gaps, tensions, validations. Generate job stories from evidence. If no research, generate job stories from CUJs and flag it.

**Output:** `output/PROCESS ARTIFACTS/03.synthesis/{NNN}.{YY}.{MM}.{DD}.{Slug}-Synthesis.md`

**Quality gate:** Every synthesis claim links to a specific PRD requirement or research finding. Job stories are in `When / I want to / so I can` format. Gaps named explicitly.

---

### Stage 4: Strategy

**Depends on:** Stage 3 (Synthesis)

**Load:** `templates/strategy.template.md` + `skills/product-personas/SKILL.md` (for persona framework)

Also load: `context/{product}.md` if it exists for this product.

**Output:** `output/PROCESS ARTIFACTS/04.strategy/{NNN}.{YY}.{MM}.{DD}.{Slug}-Strategy.md`

**Quality gate:** Explicit scope boundaries (in and out). Every CUJ traces to a synthesis finding or PRD requirement. Personas reference real roles from research.

**Optional:** If the product has complex object relationships or unclear IA, also read `skills/hashi-designer/SKILL.md` and run the OOUX analysis. Save the object map to `output/PROCESS ARTIFACTS/04.strategy/{Slug}-OOUX.md`.

---

### Stage 5: Journey map

**Depends on:** Stage 4 (Strategy)

**Load:** `templates/journey-map.template.md`

**Output:** `output/PROCESS ARTIFACTS/04.strategy/{NNN}.{YY}.{MM}.{DD}.{Slug}-JourneyMap.md`

**Quality gate:** No TBD stages. Technical grounding references real APIs. All 10 stages defined: trigger through outcome.

---

### Stage 6: Solution generation

**Depends on:** Stage 5 (Journey map)

**Load:** `skills/solution-generation/SKILL.md`

Also load: `context/{product}.md` and `context/{product}-surfaces.md` if they exist.

**What to do:** For each job story, apply two innovation lenses (Conventional, Step Eliminator). Add AI/ML-Enabled lens if `--with-ai-ml-lens` is active. Choose a recommended direction per job story. Generate Alternative Approaches A–D. Run a holistic check against the surface map.

If `--with-rigor`: after saving the solutions doc, add a `## Recommendation Defense` section (assumption inventory, per-alternative justification, research grounding). Do not proceed to PDR-001 until this section exists.

**Output:** `output/PROCESS ARTIFACTS/05.solutions/{NNN}.{YY}.{MM}.{DD}.{Slug}-Solutions.md`

**Quality gate:** Every solution maps to a job story. Every alternative has a tier (Grounded/Ambitious), frame, concept, job story coverage, key difference, tradeoff, and innovation rating. AI/ML lens (if active) names what the system specifically observes or infers.

---

### Stage 7: PDR chain

**Depends on:** Stage 6 (Solutions). Each PDR depends on the previous one.

**Load:** `templates/pdr.template.md`

Run in order:

**PDR-001: Architecture**
- Depends on: Journey map + solutions doc
- If `--with-rigor`: score each candidate pattern against the 6 design principles before committing. Record as `## Design Principles Filter`.
- Output: `output/PROCESS ARTIFACTS/06.pdrs/{NNN}.{YY}.{MM}.{DD}.PDR-Architecture-{Slug}.md`

**PDR-004: WireframePlan** (default — depends on PDR-001)
- State count: 1 resolution state per section (the feature working at its end condition). Do not spec starting or in-progress states unless the section's design decision is in the transition.
- If `--with-rigor`: each story spec includes a `## Design Criteria` block — what a score-2 DQA outcome looks like for this component.
- Output: `output/PROCESS ARTIFACTS/06.pdrs/{NNN}.{YY}.{MM}.{DD}.PDR-WireframePlan-{Slug}.md`

**With `--with-full-pdrs` — insert PDR-002 and PDR-003 between Architecture and WireframePlan:**

**PDR-002: Scenario**
- Depends on: PDR-001
- Output: `output/PROCESS ARTIFACTS/06.pdrs/{NNN}.{YY}.{MM}.{DD}.PDR-Scenario-{Slug}.md`

**PDR-003: JourneyMap**
- Depends on: PDR-002
- Output: `output/PROCESS ARTIFACTS/06.pdrs/{NNN}.{YY}.{MM}.{DD}.PDR-JourneyMap-{Slug}.md`

**PDR-004: WireframePlan** (with `--with-full-pdrs` — depends on PDR-003 instead of PDR-001)

**Skip in `--reasoning-only` mode.** Stop after Stage 6.

---

## Pipeline outputs

These run after Stage 7 (or after Stage 6 for `--reasoning-plus`). They don't have stage numbers because they branch from the backbone.

### Product Metrics (run before Feature Brief)

**Load:** `skills/product-metrics/SKILL.md`

**Requires:** Strategy doc (Stage 4) + Synthesis doc (Stage 3)

**Output:** `output/PROCESS ARTIFACTS/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-Metrics.md`

---

### Feature Brief

**Load:** `skills/feature-brief/SKILL.md`

**Requires:** Solutions doc (Stage 6). Run Product Metrics first — the brief embeds metrics in Section 6.

**Output:** `output/PROCESS ARTIFACTS/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-FeatureBrief.md`

**Quality gate:** Every feature traces to a job story. Every feature has an innovation lens, constraints, open creative space, and definition of success. Section 6 (Metrics) is present.

---

### Storybook stories

**Requires:** PDR-004 (WireframePlan)

**What to do:** For each story in PDR-004's spec, generate a `.stories.tsx` file. Every story used in a showcase config requires the **dual export pattern**:

```tsx
// Named function export — required for showcase
export function EnrollmentQueue() { return <EnrollmentQueueResolution />; }

// Storybook StoryObj — Canonical_ prefix to avoid name collision
export const Canonical_EnrollmentQueue: StoryObj = { render: () => <EnrollmentQueueResolution /> };
```

The named function is what the showcase config imports. The `Canonical_` StoryObj is what Storybook renders. Never export a bare `StoryObj` under the showcase-facing name — it's a plain object, not callable, and produces a blank section in the showcase.

**Visual style — Swiss outer shell, Apple wireframe content**: The showcase outer shell (ShowcasePage, ShowcaseNav, ShowcaseSection headers/annotations) uses Swiss tokens (IBM Plex Sans, Barlow Condensed, `#e63946` red accent, flat rectangles, no border-radius). Story components inside the content area must use Apple HIG tokens so the wireframes look like product UI: `Plus Jakarta Sans`, `#0071e3` blue, `borderRadius: 16`, traffic-light dots, `rgba(0,0,0,0.08)` borders. Do NOT apply Swiss tokens to story components.

**Output:** `storybook/stories/wireframes/{Slug}.stories.tsx` (one file per component or view). Fixture data in co-located `_*-fixtures.ts` files.

**Quality gate:** Every story in PDR-004's spec has a corresponding `.stories.tsx`. Stories render without errors in Storybook. Named exports used in showcase configs are React function components (not StoryObj).

---

### Showcase config

**Requires:** Storybook stories + PDR-004 spec

**What to do:** Create `showcase/showcases/{slug-kebab}/config.tsx`. Always include the preamble import from the start — `preamble.gen.ts` is generated in the next step, but the import must be in config.tsx now or the journey map, job stories, and metrics will be missing from the showcase.

Minimum config shape:
```tsx
import type { ShowcaseConfig } from '../../src/types';
import { preamble } from './preamble.gen';
import { MyStory } from '../../../storybook/stories/wireframes/MyStory.stories';

export const config: ShowcaseConfig = {
  title: '...',
  subtitle: '...',
  meta: { pdr: 'PDR-NNN', date: 'YYYY-MM-DD' },
  outputName: 'NNN.Slug-Wireframes',
  theme: 'grayscale',
  preamble,
  sections: [ ... ],
};
```

Required fields per section: `id` (kebab-case), `title`, `subtitle` (one sentence), `states` (`{ 'Recommended': StoryExport }`), `annotation` (structured HTML — see format below). Do not write plain text in the annotation field — it will render as an unformatted wall of text.

```html
<div class="ann-grid">
  <div class="ann-block">
    <h3>What this is</h3>
    <p>One or two sentences on what this surface does.</p>
  </div>
  <div class="ann-block">
    <h3>Design rationale</h3>
    <p>Why it's designed this way — the key decision and tradeoff.</p>
  </div>
  <div class="ann-block">
    <h3>Key interactions</h3>
    <ul>
      <li><strong>Label</strong> — what it does</li>
    </ul>
  </div>
  <div class="ann-block">
    <h3>Open questions</h3>
    <ul>
      <li>Any unresolved decisions the engineer or PM should flag.</li>
    </ul>
  </div>
</div>
```

---

### Showcase context (preamble)

**Requires:** At minimum, a synthesis doc (`output/PROCESS ARTIFACTS/03.synthesis/`). Pulls in job stories, key metrics, design principles, journey map stages, and PDR cards automatically.

**Build:**
```bash
just showcase-context {Slug}
# without just:
node scripts/build-showcase-context.js --slug {Slug}
```

This generates `showcase/showcases/{slug-kebab}/preamble.gen.ts`. Missing artifacts are skipped gracefully — no error if principles or journey map don't exist yet.

Run this **before** `just showcase-build`. If the preamble isn't wired into `config.tsx`, the showcase will have no journey map or product context section.

---

### Showcase build

**Requires:** Storybook stories + `config.tsx` + `preamble.gen.ts`

**Build:**
```bash
just showcase-build
# without just:
cd showcase && npm run build
cp showcase/dist/*.html "output/PROCESS ARTIFACTS/08.showcases/"
```

Output copied automatically to `output/PROCESS ARTIFACTS/08.showcases/`.

---

### Alt mocks (opt-in — `--with-alt-mocks`)

**Load:** `skills/alt-mocks/SKILL.md`

**Requires:** Solutions doc + story files for all showcase sections

**What to do:** Generate Alt A and Alt C wireframe components per showcase section. Wire them into the showcase config as alt pills. Rebuild showcase.

Add `--all-alts` to generate all four (A, B, C, D).

---

## Building the deliverables hub

After the showcase and feature brief are complete, build the hub:

```bash
just showcase-hub {Slug} [{seq}]
# Example:
just showcase-hub VaultTPM 112
# without just:
node scripts/build-showcase-hub.js --slug {Slug}
node scripts/build-showcase-hub.js --slug {Slug} --seq {seq}
```

This produces a single-file HTML with three tabs: Feature Brief, Showcase, Alternatives. Feature Brief tab is omitted gracefully if no `*-FeatureBrief.md` exists for the slug.

Output: `{seq}.{date}.{Slug}-Deliverables.html` (project root)

---

## Post-run catalog (required step)

After the hub is built and the deliverable is confirmed written, present the following catalog to the user. This is a required step — do not skip it or bury it in a summary paragraph. Format it as a numbered list with one-line descriptions. Lead with the skills most relevant given what this run did and did not include.

Present it like this (adapt the intro line to what actually ran):

> The deliverable is ready. Here's what you can add next:
>
> **Deepen the design**
> 1. **Content Design** — evaluates every UI string in the wireframes and rewrites for clarity, hierarchy, and correctness. Feeds into Figma Make Prompt.
> 2. **Design Quality Assessment** — scores each wireframe section across five quality dimensions. Surfaces blind spots.
> 3. **Design Principles** — derives a set of product-specific design principles from the job stories and architecture, then scores the wireframes against them.
> 4. **Holistic Eval** — runs all three above in sequence.
>
> **Extend the output**
> 5. **More Alts** — adds visual wireframes for Alternative A and C (or all four) inside the showcase. Right now the Alternatives tab is text-only.
> 6. **Figma Make Prompt** — generates a machine-readable spec for Figma Make or similar AI design tools.
> 7. **Research Plan** — writes a usability study plan to validate the recommended direction with real users.
>
> **Stakeholder output**
> 8. **Case Study** — produces a stakeholder deck as a single-file HTML presentation.
>
> Just say the name or number to run one.

If evals (`--with-evals`) already ran, omit items 1–4. If alt mocks already ran, omit item 5. Adapt the intro to reflect what the run included.

After the skill list, add one line:

> Other run modes available for next time: `--showcase-only` (visual output only, fastest), `--reasoning-only` (stops at solutions doc), `--reasoning-plus` (full PDR chain + Feature Brief, no wireframes).

---

## Checkpointing

After every stage completes, write or overwrite `output/PROCESS ARTIFACTS/.pipeline-resume.md`:

```
# Pipeline Resume Point
slug: {Slug}
date: {YYYY-MM-DD}
flags: {flags used}
last_completed: {stage name and file written}
next_stage: {next stage name}
next_file: {full filename}
seq: {next sequence number}
status: in_progress
```

At the start of a run, check if `.pipeline-resume.md` exists. If it does and the slug matches, resume from `next_stage`. If the slug doesn't match, treat it as a prior run log and start fresh.

On full completion, update `status: complete`.

---

## Optional post-pipeline skills

These can run after any pipeline run or standalone.

| Skill | When to use | Load |
|-------|-------------|------|
| Research Plan | After Feature Brief — validates proposed solutions with real users | `skills/research-plan/SKILL.md` |
| Figma Make Prompt | After PDR-004 — machine-readable spec for AI design tools | `skills/figma-make-prompt/SKILL.md` |
| Content Design | After PDR-004 or showcase — evaluates UI copy with rewrite layer | `skills/content-design/SKILL.md` |
| Design Quality Assessment | After PDR-004 or showcase — 5-dimension design evaluation | `skills/design-quality-assessment/SKILL.md` |
| Design Principles | After DQA or standalone — 6-principle scoring | `skills/design-principles/SKILL.md` |
| Holistic Eval | Runs all three eval skills in sequence | `skills/holistic-eval/SKILL.md` |
| Case Study | Opt-in — stakeholder deck as single-file HTML | `skills/case-study/SKILL.md` |
| More Alts | Post-pipeline — add alt wireframes to an existing showcase | `skills/more-alts/SKILL.md` |
| Design Gap Analysis | Cross-references a design artifact against pipeline artifacts | `skills/design-gap-analysis/SKILL.md` |

---

## File naming

All pipeline output uses: `{NNN}.{YY}.{MM}.{DD}.{Slug}-{DocName}.md`

- `NNN` — zero-padded sequence number, increments across the whole repo
- `YY.MM.DD` — date created
- `Slug` — the product/feature name in PascalCase (e.g. `VaultTPM`, `TerraformCodeGen`)

To find the next sequence number: check the highest `NNN` in `output/PROCESS ARTIFACTS/` across all subdirectories.

---

## Adding a new product

1. Create `context/{product}.md` — domain knowledge: what the product is, core concepts, operator workflows, evaluation implications. Follow the structure of `context/vault.md`.
2. Create `context/{product}-surfaces.md` — surface map: UI inventory with connections and adjacent surfaces. Required for the solution generation holistic check. Follow the structure of `context/vault-surfaces.md`.
3. Start the pipeline with a PRD.

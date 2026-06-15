# Designer Day Zero — Agent Instructions

This file is the canonical instruction set for any AI agent working in this workspace. It is model-agnostic. Load it regardless of which tool you are using.

**First run?** Read `RUN.md` before this file. It has the step-by-step walkthrough — inputs required, stage sequence, how to invoke each skill by file path, and how to build the final output. This file is the reference you return to during a run.

---

## What This Workspace Is

Designer Day Zero is a self-contained design pipeline that turns product requirements and user research into structured design artifacts — synthesis docs, strategy docs, journey maps, PDRs — and then into feature briefs, case studies, and interactive showcases. Those artifacts feed into **workflows** - build tools that produce different deliverables.

Read `PROCESS.md` in this directory on first load. It defines the pipeline stages, PDR system, dependency rules, quality gates, and available workflows. Everything you produce must conform to it.

**Audience: designers.** Every pipeline output — feature briefs, showcases, Figma Make prompts, DQA reports, content assessments — is a document for a designer to read, review, and act on. It is not an engineering handoff artifact. When describing outputs, gaps, or what a skill produces, frame everything in terms of what a designer needs: visual completeness, state coverage, copy quality, flow accuracy. Never frame gaps in terms of API contracts, implementation mapping, or what an engineer could or couldn't do with the output.

---

## Skills

### hashi-designer

Two capabilities: OOUX analysis and UXDR documentation.

- **OOUX/ORCA**: Object-oriented UX analysis - Objects, Relationships, CTAs, Attributes. Use before or alongside journey mapping when IA is unclear or the product has complex object relationships.
- **UXDR**: Lightweight UX Decision Record for in-flight decisions that don't warrant a full PDR.

Skill source: `skills/hashi-designer/SKILL.md`.

---

### design-quality-assessment

Load when evaluating any interface, flow, or design artifact. Runs a 5-dimension assessment:

1. Mental Model Integrity
2. Reduction & Necessity
3. Heuristic Risk Radar
4. Spatial & Interaction Harmony
5. Workflow Power & Autonomy

Produces per-dimension scores (1-10), strengths, weaknesses, highest-leverage improvement, and a strategic recommendation.

Skill source: `skills/design-quality-assessment/SKILL.md`.

**Requires an observable artifact** - screenshot, prototype, wireframe, or spec. Does not run on PRDs or abstract requirements.

**Persona dependency**: Before running, read `output/04.strategy/{slug}-Strategy.md` to load the product-specific personas. Evaluate each persona against their assigned dimensions only.

---

### design-principles

Scores the artifact against 6 principles on a 0-1-2 scale. Can run independently or alongside design-quality-assessment. If running both, run DQA first — but DQA is not required.

1. End to end - In and out of our products
2. Unified and consistent
3. Content is clear and technically accurate
4. The right interface for the right JTBD
5. We are trusted partners - Guide and recommend *(advisory — low score is a signal, not a gate)*
6. Design for the right scale

Skill source: `skills/design-principles/SKILL.md`. Run after dimensions, not before.

---

### product-personas

Load when defining personas for a new product or reviewing existing ones. Contains the persona template, validation rules, dimension assignment guide, and anti-patterns.

Skill source: `skills/product-personas/SKILL.md`.

**Note**: This skill defines the framework. Product-specific personas are defined during Stage 4 (Strategy) and live in `output/04.strategy/{slug}-Strategy.md`. When running an evaluation, pull personas from the strategy doc — not from this skill.

---

### content-design

Load when evaluating UI copy - labels, CTAs, error messages, tooltips, and empty states. Runs a 4-dimension content assessment and produces a rewrite layer for failures where context is sufficient.

Skill source: `skills/content-design/SKILL.md`.

**Invoke independently** - run after or alongside design-quality-assessment. Does not require personas.

**Two core rules:**
- Labels and CTAs: precision over benefit framing
- Helper text, tooltips, empty states: apply the "And why is that a good thing?" test

---

## Evaluation Workflow

When asked to evaluate a design:

1. Confirm there is an observable artifact (screenshot, prototype, wireframe, spec)
2. Load the product context from `context/{product}.md`
3. Read `output/04.strategy/{slug}-Strategy.md` for product-specific personas
4. Load `skills/design-quality-assessment/SKILL.md` and run the 5-dimension assessment
5. Load `skills/design-principles/SKILL.md` and score against the 6 principles
6. Load `skills/content-design/SKILL.md` for a content-specific pass with rewrites
7. If personas are not yet defined, load `skills/product-personas/SKILL.md` and define them first using research from `output/02.research/` and strategy from `output/04.strategy/`

---

### feature-brief

Load when documenting proposed solutions for a project. Produces one document covering all features in scope - the problem, users, job stories, per-feature solution direction, constraints, open creative space, definition of success, and quality bar. Does not specify visual design, layout, or component choices.

Skill source: `skills/feature-brief/SKILL.md`.

**Requires**: synthesis job stories, strategy personas, solution-generation output. Can run standalone from a product description if pipeline has not been run.

---

### research-plan

Load when generating a research plan to validate proposed solutions with real users. Produces an actionable plan with assumptions ranked by risk, matched research methods, participant screener, session guides, stimulus requirements, and success criteria with pass/fail thresholds.

Skill source: `skills/research-plan/SKILL.md`.

**Requires**: feature brief. Also reads strategy personas and solution-generation innovation ratings. Can run standalone from a feature description if pipeline has not been run.

**Key rule**: Transformative features always get a concept test. Innovative features get usability testing at minimum. Incremental features following established patterns may not need dedicated research.

**Output**: `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-ResearchPlan.md`

---

### figma-make-prompt

Load when generating a machine-readable spec for Figma Make or equivalent AI design tools. Produces a structured brief that answers *what exactly* - component names, content strings, states, interactions, data examples, and accessibility requirements. Every gap is flagged, never guessed.

Skill source: `skills/figma-make-prompt/SKILL.md`.

**Requires**: PDR-004 (WireframePlan) for component inventory, PDR-003 (JourneyMap) for data contracts, content-design skill output for copy.

**Output**: `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-FigmaMakePrompt.md`

---

### case-study

Opt-in skill. Load when a stakeholder-facing presentation is needed. Produces a structured deck-like case study rendered as single-file HTML via the Vite showcase builder.

Skill source: `skills/case-study/SKILL.md`.

**7 sections:** Background, Users & Pain Points, Product Challenges, Solutions, Decisions & Tradeoffs, Suggested Follow-ups, Suggested Metrics.

**Requires**: completed pipeline through solution-generation. Automatically runs product-metrics if metrics haven't been generated. **Two outputs**: (1) `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-CaseStudy.md` (markdown source for reference), (2) `showcase/showcases/{slug}-case-study/config.ts` structured as a `CaseStudyConfig`, built by `CaseStudyPage.tsx` into `output/08.showcases/` via the Vite showcase builder.

**Audience**: internal stakeholders - PMs, engineers, design peers. Not executives.

**Default pipeline behavior**: Not included. Skip unless explicitly requested — it is the most token-intensive pipeline output. Run with `--with-case-study` or ask for it after the pipeline completes.

---

### solution-generation

Load after the journey map is complete, before PDR-001. Generates solution candidates for each job story across two innovation lenses by default; three with `--with-ai-ml-lens`.

Skill source: `skills/solution-generation/SKILL.md`.

**Two lenses per job story (default):**
- Conventional (Incremental)
- Step Eliminator (Transformative) - what makes the step unnecessary entirely

**Third lens (opt-in — `--with-ai-ml-lens`):**
- AI/ML-Enabled (Innovative) - must name what the system specifically observes or infers

**Requires**: job stories from `output/03.synthesis/`, CUJs from `output/04.strategy/`, product context from `context/{product}.md`, and surface map from `context/{product}-surfaces.md`. If no surface map exists, flag it and proceed with limited peripheral vision.

**Output**: `output/05.solutions/{NNN}.{YY}.{MM}.{DD}.{Slug}-Solutions.md`. Recommended direction is carried into PDR-001.

---

### product-metrics

Load when asked to suggest metrics for a product or feature. Suggests 5 metrics across each of 6 categories, grounded in the specific product context.

Skill source: `skills/product-metrics/SKILL.md`.

**Can run from the pipeline** (reads PRD, synthesis, strategy docs) or **standalone** (accepts a product description directly).

**6 categories:** Health, Usage, Adoption, Satisfaction, Ecosystem, Outcome.

---

## Product Context

The `context/` folder contains product-specific domain knowledge. Load the relevant file before any evaluation or design work on that product.

| File | Purpose |
|------|---------|
| `context/vault.md` | Vault domain knowledge - concepts, operations, evaluation implications |
| `context/vault-surfaces.md` | Vault surface map - UI inventory with connections and adjacent surfaces |

When adding a new product, create two files in `context/`:
- `{product}.md` - domain knowledge following the structure of `vault.md`
- `{product}-surfaces.md` - surface map following the structure of `vault-surfaces.md`

The surface map is required for the solution-generation skill's holistic check. Without it, solutions are evaluated in isolation.

---

## Pipeline Evaluation Mode

The three evaluation skills — **content-design**, **design-quality-assessment**, and **design-principles** — are optional. The pipeline runs end-to-end without them. When included, they shape the final output: content assessment informs FMB copy strings, DQA and principles findings feed into the case study's Decisions & Tradeoffs section and the feature brief's quality bar targets, and all three surface as tabs in the deliverables hub.

**Without evaluations (default):**
Run Stages 0-7 + Product Metrics + Feature Brief. Skip alt mocks, content, DQA, and principles. Showcase: 1 resolution state per section, recommended direction only, no alt pills. Deliverables hub: 3 tabs — Feature Brief, Showcase, Alternatives (written, parsed from solutions doc). Feature brief omits the design quality section.

**With rigor (`--with-rigor`):**
Adds three steps that challenge the direction and constrain the execution — all pre-wireframe:
1. After solutions doc, before PDR-001: add `## Recommendation Defense` section to solutions doc. Requires assumption inventory, per-alternative justification (why recommendation beats Alt A–D for each job story), and research grounding with synthesis citations. Solutions doc is not complete without this section when flag is active.
2. At PDR-001 (Architecture): score each candidate pattern against the 6 design principles before committing. Record as `## Design Principles Filter` in PDR-001. Low scores allowed — tradeoff must be stated.
3. At PDR-004 (WireframePlan): each story spec includes a `## Design Criteria` block — what a score-2 DQA outcome looks like for this component. Agent designs to those targets.

**With evaluations (`--with-evals` or "run with evaluations"):**
Run the full pipeline, then at the appropriate points:
- After PDR-004: run content-design → informs FMB copy strings
- After Showcase or PDR-004: run design-quality-assessment
- After DQA (or independently): run design-principles

Then rebuild deliverables with `just build` to populate the evaluation tabs.

**Stacked (`--with-rigor --with-evals`):**
Most rigorous path. Challenge direction and constrain execution upfront (`--with-rigor`), then score the result retrospectively (`--with-evals`). Closes the loop analytically.

**With case study (`--with-case-study`):**
Run after the pipeline completes. Most token-intensive output — skip by default. Produces a deck-like HTML presentation for stakeholder reviews. Can also be run standalone after a prior pipeline run.

**Full PDR chain (opt-in — `--with-full-pdrs`):**
Adds PDR-002 (Scenario) and PDR-003 (JourneyMap) between Architecture and WireframePlan. Use when edge case coverage and data contracts need to be locked before wireframing — detailed design reviews, handoffs to engineering, or runs where the architecture is novel enough to warrant stress-testing before committing to UI specs.

**Alt mocks (opt-in — `--with-alt-mocks`):**
Run after story files are written, before `just showcase-build`. Generates Alt A and Alt C per showcase section — matching the two alternatives the solutions doc generates by default. Add `--all-alts` to generate all four (A, B, C, D); solutions doc must also have been run with `--all-alts` for B and D to exist. Skipped in the default run and in `--showcase-only` mode. Use when visual comparison of alternatives alongside the showcase is needed.

**Showcase-only (`--showcase-only`):**
Speed mode. Runs the full pipeline internally (PRD → PDR chain) but produces a minimal deliverable. Use when the goal is a visual as fast as possible without alt mock work.

What runs: all pipeline stages (0-7), Storybook stories, showcase build. What is skipped: alt mocks, Feature Brief, Product Metrics, eval tabs, "How This Works" tab, case study. If Feature Brief is added to a `--showcase-only` run (e.g. `--showcase-only + feature brief`), Product Metrics must also run before the Feature Brief is generated.

PDR-WireframePlan in this mode: spec 1 resolution state per section only (feature working, at its end condition). Do not spec starting or in-progress states.

Showcase config in this mode: no `alts` array, no alt state keys — recommended states only.

Output: a 2-tab hub (Showcase + Alternatives). Build with `just showcase-hub <Slug> [<seq>]`. The Alternatives tab is parsed from the solutions doc — all four alternatives (A–D), same format as `build-alternatives.js`.

What the hub does not include: Feature Brief tab, How This Works tab, eval tabs. If you later need those, run the full pipeline deliverables build separately.

Whoever is running the pipeline decides which flags to include. If not specified, use the default mode — do not ask.

---

## Pipeline Run Checkpointing

Context limits or mid-run interruptions can stop a pipeline before it finishes. To allow any agent to resume exactly where a prior run stopped, the pipeline writes a checkpoint file after every stage.

### Checkpoint file

Location: `output/PROCESS ARTIFACTS/.pipeline-resume.md`

Write or overwrite this file after completing each pipeline stage and after each PDR is saved. Format:

```
# Pipeline Resume Point
slug: {Slug}
date: {YYYY-MM-DD}
flags: {e.g. default (2 alts) | --with-rigor | --showcase-only}
last_completed: {stage name and file written, e.g. Stage 7 — PDR-002 Scenario (093.26.04.30.PDR-Scenario-VaultNextMigration.md)}
next_stage: {stage name, e.g. Stage 7 — PDR-003 JourneyMap}
next_file: {full filename, e.g. 094.26.04.30.PDR-JourneyMap-VaultNextMigration.md}
seq: {next sequence number, e.g. 094}
status: in_progress
```

### Rules

- **At pipeline start**: Check if `.pipeline-resume.md` exists. If it does and the slug matches the current run, read it and resume from `next_stage` — do not re-run completed stages.
- **After each stage write**: Overwrite `.pipeline-resume.md` with updated state before moving to the next stage. This is a required step, not optional.
- **On full completion**: Update status to `complete` and write the final `last_completed` entry. Do not delete the file — it serves as a run log.
- **Conflict**: If `.pipeline-resume.md` exists but the slug does not match the current run, treat it as a prior run log and start fresh (do not overwrite until the user confirms).

---

## Pipeline (Stages 0-7 + Showcase Workflow)

**Checkpoint rule (applies to all stages)**: After saving any stage output file, immediately write/overwrite `.pipeline-resume.md` before doing anything else. Do not batch checkpoint writes across stages.

---

### Stage 0 (Optional): Notes Intake

**Trigger**: Designer has raw meeting recordings, async threads, or stakeholder conversations that haven't been formalized.

1. Load `templates/notes-intake.template.md`
2. Extract: TL;DR, Key Points, Decisions, Open Questions
3. Flag which content is relevant to PRD intake vs. research intake
4. Preserve raw content verbatim under `## Raw Notes`
5. Quality gate: every decision in the raw notes appears in `## Decisions`
6. Save to `output/00.notes/{NNN}.{YY}.{MM}.{DD}.{Slug}-Notes.md`

### Stage 1: PRD Intake

**Trigger**: Designer pastes or references a PRD (Google Doc export, markdown, pasted text).

1. Load `templates/prd-intake.template.md`
2. Extract: Product goal, success metrics, user problem, requirements, constraints, open questions
3. Preserve the raw PRD content verbatim under `## Raw PRD`
4. Quality gate: all stated requirements appear in `## Requirements`; success metrics are explicit
5. Save to `output/01.prd/{NNN}.{YY}.{MM}.{DD}.{Slug}-PRD.md`

### Stage 2: Research Intake

**Trigger**: Designer pastes a transcript or references a findings deck.

1. Load `templates/research-intake.template.md`
2. For transcripts: extract participant quotes, observed behaviors, pain points, unmet needs
3. For findings decks: extract themes, supporting evidence, severity ratings, recommendations
4. Preserve raw content verbatim under `## Raw Source`
5. Quality gate: every finding traces to a specific source quote or data point
6. Save to `output/02.research/{NNN}.{YY}.{MM}.{DD}.{Slug}-Research.md`

### Stage 3: Synthesis

**Trigger**: Designer says "synthesize" or both a PRD and research intake exist for the same topic.

1. Load `templates/synthesis.template.md`
2. Cross-reference PRD requirements against research findings - surface gaps, tensions, validations
4. Identify: confirmed user needs, conflicting signals, missing data, design opportunities
5. Quality gate: every synthesis claim links to a specific PRD requirement or research finding; gaps are named explicitly
6. Save to `output/03.synthesis/{NNN}.{YY}.{MM}.{DD}.{Slug}-Synthesis.md`

### Stage 4: Strategy

**Trigger**: Designer says "strategy" or a synthesis doc exists.

1. Load `templates/strategy.template.md`
2. Load product-personas for persona framework and JTBD/CUJ formats
3. Define scope, personas, CUJ inventory, and deliverables
4. Every CUJ must trace to a specific synthesis finding or PRD requirement
5. Personas must reference real roles from research, not invented ones
6. Quality gate: explicit scope boundaries (what's in, what's out)
7. Save to `output/04.strategy/{NNN}.{YY}.{MM}.{DD}.{Slug}-Strategy.md`

**Optional - OOUX**: If the product has complex object relationships or the IA is unclear, load `skills/hashi-designer/SKILL.md` and run OOUX/ORCA before or alongside Stage 5. Save the object map to `output/04.strategy/{slug}-OOUX.md`.

### Stage 5: Journey Map

**Trigger**: Designer says "journey map" or a strategy doc exists with defined CUJs.

1. Load `templates/journey-map.template.md`
2. Load product-personas for JTBD statements and CUJ format
3. Build 10-stage structure: trigger through outcome
4. For each stage: define user action, agent/system action, touchpoint, system calls, data in/out, failure mode
5. Quality gate: no TBD stages, technical grounding references real APIs
7. Save to `output/04.strategy/{NNN}.{YY}.{MM}.{DD}.{Slug}-JourneyMap.md`

### Stage 6: Solution Generation

**Trigger**: Designer says "solutions" or "generate solutions", or a journey map is complete.

1. Load `skills/solution-generation/SKILL.md`
2. Load product context from `context/{product}.md` and surface map from `context/{product}-surfaces.md`
3. For each job story: apply two lenses (Conventional, Step Eliminator); add AI/ML-Enabled if `--with-ai-ml-lens` is active
4. Recommend a direction per job story with rationale
5. Run holistic check against surface map for adjacent surface conflicts
6. Quality gate: every solution maps to a job story; if AI/ML lens runs, it must name what the system specifically observes or infers
7. Save to `output/05.solutions/{NNN}.{YY}.{MM}.{DD}.{Slug}-Solutions.md`

### Stage 7: PDR Chain

**Trigger**: Designer says "PDR" or "design record", or a journey map is complete.

1. Load `templates/pdr.template.md`
2. **Default — two PDRs:**
   - PDR-001: Architecture (depends on journey map + solutions doc)
   - PDR-004: WireframePlan (depends on PDR-001)
3. **With `--with-full-pdrs` — four PDRs** (run PDR-002 and PDR-003 between Architecture and WireframePlan):
   - PDR-001: Architecture
   - PDR-002: Scenario — stress-tests the architecture against specific user flows; surfaces edge cases and missing states before wireframing
   - PDR-003: JourneyMap — data contracts, state machine, service dependencies, timing budget
   - PDR-004: WireframePlan (depends on PDR-003)
4. Every PDR must declare `Depends on:` with links to upstream artifacts
5. No circular dependencies. The graph is a DAG.
6. Apply the quality gate for each PDR type (see PROCESS.md)
7. Save to `output/06.pdrs/{NNN}.{YY}.{MM}.{DD}.PDR-{Type}-{Subject}.md`

### Post-run catalog (required step)

After the deliverables hub is built and the output file is confirmed written, present the post-run catalog to the user. This is a required step — do not skip it or fold it into a summary sentence.

Format it as a short numbered list grouped by purpose. Lead with the skills most relevant given what this run did and did not include (e.g., if evals were skipped, lead with Content Design / DQA / Design Principles; if alt mocks were skipped, surface More Alts prominently). If a skill already ran as part of this run, omit it from the list.

The user should be able to respond with the name or number to invoke a skill. When they do, load the corresponding SKILL.md and run it.

Catalog (adapt the groupings and omit already-run skills):

**Deepen the design**
- **Content Design** — evaluates every UI string in the wireframes and rewrites for clarity, hierarchy, and correctness
- **Design Quality Assessment** — scores each wireframe section across five quality dimensions; surfaces blind spots
- **Design Principles** — derives product-specific design principles from the job stories and architecture, then scores the wireframes against them
- **Holistic Eval** — runs all three above in sequence

**Extend the output**
- **More Alts** — adds visual wireframes for Alternative A and C inside the showcase (right now the Alternatives tab is text-only)
- **Figma Make Prompt** — generates a machine-readable spec for Figma Make or similar AI design tools
- **Research Plan** — writes a usability study plan to validate the recommended direction with real users

**Stakeholder output**
- **Case Study** — produces a stakeholder deck as a single-file HTML presentation

### Pipeline Outputs

These branch from the backbone. They don't have stage numbers because they're produced on demand, not in sequence.

- **Feature Brief**: Load `skills/feature-brief/SKILL.md`. Requires Stage 6 (solutions). Always run Product Metrics before generating the Feature Brief if a Metrics doc doesn't already exist — the Feature Brief embeds metrics in Section 6. Save to `output/07.briefs/`
- **Research Plan**: Load `skills/research-plan/SKILL.md`. Requires Feature Brief. Save to `output/07.briefs/`
- **Content Design**: Load `skills/content-design/SKILL.md`. Requires PDR-004 (minimum); Showcase HTML preferred. Recommended before Figma Make Brief — FMB uses content assessment copy strings if available, but can proceed without it. Save to `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-ContentAssessment.md`
- **Product Metrics**: Load `skills/product-metrics/SKILL.md`. Requires Strategy (Stage 4) + Synthesis (Stage 3). Can run standalone. Auto-runs before Case Study if not yet generated. Save to `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-Metrics.md`
- **Figma Make Prompt**: Load `skills/figma-make-prompt/SKILL.md`. Requires Stage 7 (PDR-004) + Content Design output. Save to `output/07.briefs/`
- **Case Study**: Load `skills/case-study/SKILL.md`. Requires Stage 6 (solutions). Save to `output/07.briefs/`, built to `output/08.showcases/`
- **Showcase**: Requires Stage 7 (PDR-004). Steps: (1) generate Storybook stories, (2) write `showcase/showcases/{slug}/config.tsx` with `annotation` fields (see Showcase Workflow below), (3) run `just showcase-context {Slug}` to generate preamble, (4) wire `preamble` into config.tsx, (5) run `just showcase-build`. Output to `output/08.showcases/`
- **Design Quality Assessment**: Load `skills/design-quality-assessment/SKILL.md`. Requires PDR-004 (minimum); Showcase HTML preferred for fuller coverage. Read `output/04.strategy/{slug}-Strategy.md` for product-specific personas before running. Save to `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-DesignAssessment.md`
- **Design Principles**: Load `skills/design-principles/SKILL.md`. Requires an observable artifact. Can run independently or after Design Quality Assessment. Save to `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-DesignPrinciples.md`
- **Holistic Eval**: Load `skills/holistic-eval/SKILL.md`. Runs content-design → DQA → design-principles in sequence against the same artifact. Replaces invoking the three eval skills individually. Requires an observable artifact.
- **More Alts**: Load `skills/more-alts/SKILL.md`. Standalone post-pipeline alt generation — adds Alt A+C (or all four with `--all-alts`) to an existing showcase. Requires solutions doc and story files from a prior run. For alts during a pipeline run, use alt-mocks instead.
- **Design Gap Analysis**: Load `skills/design-gap-analysis/SKILL.md`. Cross-references a design artifact against upstream pipeline artifacts (synthesis, strategy, surface map, solutions doc). Produces a structured gap report — not a quality score. Requires synthesis + strategy docs at minimum.

### alt-mocks

Opt-in pipeline skill. Generates Alt A and Alt C wireframe components per showcase section (one grounded, one ambitious) and wires them into the showcase config as alt pills. Add `--all-alts` to generate all four (A, B, C, D) when both skills are run with that flag. Invoke with `--with-alt-mocks`.

For standalone post-pipeline alt generation, use `skills/more-alts/SKILL.md`.

Skill source: `skills/alt-mocks/SKILL.md`.

**Two invocation timings:**
- During a pipeline run — runs after story files are written, before `just showcase-build`
- Standalone after the fact — reads existing solutions doc + story files from a prior run, rebuilds the showcase with alt pills added

**Requires**: Solutions doc (Stage 6) with Alternative Approaches A–D, and story files for all showcase sections.

**Output**: `storybook/stories/wireframes/{Slug}-AlternativeStates.stories.tsx` (new), updated `showcase/showcases/{slug}/config.tsx`, rebuilt showcase HTML.

**Default pipeline behavior**: Not included. The default hub's Alternatives tab (written, parsed from the solutions doc) covers all four alternative concepts as text with zero extra cost. Use `--with-alt-mocks` when visual comparison of alternatives in the showcase is needed.

---

### Showcase Workflow: Storybook Stories

**Trigger**: Designer says "stories" or a WireframePlan PDR exists.

1. Generate `.stories.tsx` files from PDR-004 specs and fixture data
2. Stories go in `storybook/stories/wireframes/` and import fixture data from co-located `_*-fixtures.ts` files
3. Use CSF3 format, one story file per component or view. Every story used in a showcase config requires a **dual export pattern**:
   ```tsx
   // Named function export — required for showcase (React calls this directly as <ExportName />)
   export function EnrollmentQueue() { return <EnrollmentQueueResolution />; }

   // Storybook StoryObj — Canonical_ prefix to avoid name collision
   export const Canonical_EnrollmentQueue: StoryObj = { render: () => <EnrollmentQueueResolution /> };
   ```
   The named function is what the showcase config imports. The `Canonical_` StoryObj is what Storybook renders. Never export a bare `StoryObj` under the showcase-facing name — the showcase renders imports as `<Component />`, which silently produces a blank section when given a plain object.
4. **State count**: One state per showcase section — the resolution state: the feature working, configured, or at its end condition. Do not write starting or in-progress states.
5. **Apple HIG tokens in story components**: Story components must use Apple HIG visual tokens — the showcase outer shell (ShowcasePage, ShowcaseNav, ShowcaseSection) is Swiss (IBM Plex Sans, Barlow Condensed, `#e63946` red, flat rectangles). Story components live inside the showcase's content area; they should look like Apple product UI to contrast with the Swiss chrome around them. Use: `Plus Jakarta Sans`, `#0071e3` blue, `borderRadius: 16`, traffic-light dots (`#ef4f4f`, `#f5a623`, `#61c554`), `rgba(0,0,0,0.08)` borders, card `borderRadius: 12`. Do NOT apply Swiss tokens to story components.
6. Quality gate: every story in PDR-004's spec has a corresponding `.stories.tsx`; stories render without errors in Storybook AND named exports used in showcase configs are React function components (not StoryObj).

Build and preview:
```bash
just storybook
```

### Showcase Workflow: Showcase Config

**Trigger**: Storybook stories are written.

Create `showcase/showcases/{slug-kebab}/config.tsx`. Always include the preamble import — the `preamble.gen.ts` file is generated in the next step, but the import must be in the config from the start or the journey map, job stories, and metrics will not appear in the showcase.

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

Each section requires an `annotation` field. Write it as structured HTML using the `ann-grid`/`ann-block` class pattern — this renders as a 2-column grid below the wireframe. Do not write plain text; it will render as an unformatted block.

```html
<div class="ann-grid">
  <div class="ann-block">
    <h3>What this is</h3>
    <p>What this surface does and who uses it.</p>
  </div>
  <div class="ann-block">
    <h3>Design rationale</h3>
    <p>Why it's designed this way — the key decision and tradeoff.</p>
  </div>
  <div class="ann-block">
    <h3>Key interactions</h3>
    <ul>
      <li><strong>Control label</strong> — what it does</li>
    </ul>
  </div>
  <div class="ann-block">
    <h3>Open questions</h3>
    <ul>
      <li>Unresolved decisions the team should flag before building.</li>
    </ul>
  </div>
</div>
```

---

### Showcase Workflow: Preamble (context)

Run after the config is written, before the build:
```bash
just showcase-context {Slug}
```

Reads synthesis, metrics, design principles, journey map, and PDR files from `output/PROCESS ARTIFACTS/`. Missing artifacts skip gracefully. Outputs `showcase/showcases/{slug-kebab}/preamble.gen.ts`. This populates the "Product Thinking" nav section and the journey map timeline in the showcase.

---

### Showcase Workflow: Showcase Build

**Trigger**: Config + preamble are both written.

```bash
just showcase-build
```

Quality gate: built HTML opens in a browser with no network requests; all interactions work.
5. Output lands in `showcase/dist/` and is automatically copied to `output/08.showcases/`

Build and preview:
```bash
# Development
just showcase-dev

# Production single-file HTML
just showcase-build
```

---

## Writing Rules

These are mandatory. Apply them to every artifact you produce.

- No significance narration. Don't write "That mental model matters" or "This is worth understanding."
- No setup-then-payoff. Don't write "The shortest way to explain it: X. That's not just a convenient analogy."
- No motivational sign-offs. End with next steps or open questions, not "this is how momentum starts."
- No dramatic restatement. One clear sentence beats two where the second performs conviction.
- No superlatives that sell. Don't write "the single most important constraint" - describe the constraint.
- No negation restatement. "Discovery is automatic" is complete. Don't add "not a separate step the operator must trigger."
- Avoid unicode em-dash. Use a regular hyphen (-) sparingly.

**The test**: does this sentence change what someone would do after reading? If not, cut it. Design docs are plans, not pitches.

---

## File Structure

All pipeline output uses the naming convention `{NNN}.{YY}.{MM}.{DD}.{Doc-Name}.md` - sequence number, date, descriptive slug.

```
design-second-brain/
├── setup.sh               ← run this first
├── README.md              ← human guide
├── AGENTS.md              ← this file (canonical agent instructions)
├── CLAUDE.md              ← loads this file (Claude Code auto-reads it)
├── PROCESS.md             ← pipeline definition, quality gates, PDR system
├── justfile               ← task runner recipes
├── plugins/               ← OpenCode plugins
├── context/               ← product context files (one per product)
│   ├── vault.md
│   └── vault-surfaces.md
├── skills/                ← design skills (loaded by path from this file)
│   ├── hashi-designer/
│   ├── design-quality-assessment/
│   ├── design-principles/
│   ├── product-personas/
│   ├── content-design/
│   ├── product-metrics/
│   ├── solution-generation/
│   ├── feature-brief/
│   ├── figma-make-prompt/
│   ├── case-study/
│   ├── alt-mocks/            ← pipeline skill; generates alt wireframes during a run (opt-in with --with-alt-mocks)
│   ├── more-alts/            ← standalone post-pipeline alt generation
│   ├── holistic-eval/        ← runs content-design → DQA → design-principles in sequence
│   └── design-gap-analysis/  ← cross-references design artifact against pipeline artifacts
├── templates/             ← stage templates (read-only)
│   ├── notes-intake.template.md
│   ├── prd-intake.template.md
│   ├── research-intake.template.md
│   ├── synthesis.template.md
│   ├── strategy.template.md
│   ├── journey-map.template.md
│   ├── feature-brief.template.md
│   ├── pdr.template.md
│   └── showcase.template.html
├── output/                ← your work goes here
│   ├── PROCESS ARTIFACTS/ ← pipeline stage outputs
│   │   ├── 00.notes/      ← optional notes intake
│   │   ├── 01.prd/        ← PRD intake docs
│   │   ├── 02.research/   ← research intake
│   │   ├── 03.synthesis/  ← synthesis docs
│   │   ├── 04.strategy/   ← strategy docs and journey maps
│   │   ├── 05.solutions/  ← solution generation output
│   │   ├── 06.pdrs/       ← product design records
│   │   ├── 07.briefs/     ← feature briefs, Figma Make briefs, case study markdown
│   │   └── 08.showcases/  ← built single-file HTML demos
│   └── *.html             ← deliverable hubs (one per pipeline run)
├── storybook/             ← Storybook: config, stories, tokens
│   ├── .storybook/
│   ├── stories/
│   │   └── wireframes/
│   ├── tokens/
│   └── package.json
└── showcase/              ← Vite showcase builder
    ├── package.json
    ├── vite.config.ts
    ├── src/
    └── showcases/
```

Never write outside `output/`, `storybook/stories/`, or `showcase/showcases/`. Templates are read-only.

---

## Entry points

The pipeline can be entered at any stage. Common starting prompts:

- "Here's a PRD" — extract requirements into a PRD intake doc (Stage 1)
- "Here's a research transcript / findings deck" — structure it into a research intake doc (Stage 2)
- "Synthesize these" — cross-reference PRD and research to surface gaps and opportunities (Stage 3)
- "Build a strategy for [topic]" — strategy doc with CUJs and personas (Stage 4)
- "Build a journey map for [CUJ]" — 10-stage map with technical grounding (Stage 5)
- "Generate solutions for [feature]" — two innovation lenses per job story; add `--with-ai-ml-lens` for three (Stage 6)
- "Write PDR-001 for [topic]" — start the design record chain (Stage 7)
- "Build stories for [wireframe]" — Storybook stories from PDR-004 specs (Showcase workflow)
- "Build a showcase for [feature]" — single-file HTML showcase via Vite (Showcase workflow)
- "Write a feature brief" — all features with solution direction, constraints, and success bar (Pipeline output)
- "Write a Figma Make brief" — machine-readable spec for AI design tools (Pipeline output)
- "Build a case study" — stakeholder deck as single-file HTML (Pipeline output, opt-in)

For a full step-by-step walkthrough, read `RUN.md`.

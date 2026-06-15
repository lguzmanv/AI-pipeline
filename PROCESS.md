# Designer Day Zero — Design Process

How design artifacts are produced. Follow this if you're picking up an existing design effort or starting a new one.

This process takes product requirements and user research and turns them into structured design artifacts. Those artifacts feed into workflows - build tools that produce different deliverables. The pipeline is shared; workflows are independent.

**Audience**: Designers, design engineers, and agents working in this workspace.

---

## Pipeline Stages

The pipeline has a linear backbone (Stages 0-7) and branching outputs. Each backbone stage consumes the output of the previous one. Outputs branch from the backbone once enough context exists.

```
(Notes) + PRD + Research
         |
      Synthesis
         |
      Strategy
         |
     Journey Map
         |
  Solution Generation
         |
     PDR Chain
         |
    -----+-----
    |    |    |
  Feature  Figma   Case    Showcase
  Brief    Make    Study
           Brief
```

Notes are optional. If you have ad-hoc conversations, stakeholder interviews, or async threads that inform the product direction, process them first. They feed into Stage 1 and Stage 2.

### Stage 0 (Optional): Notes Intake

**Input**: Any informal source - meeting recordings, async threads, stakeholder conversations, or working notes that haven't been formalized as a PRD or research study.
**Output**: A structured notes doc that extracts decisions, open questions, and context useful for Stage 1 or Stage 2.
**When to use**: When raw conversations contain product direction, constraints, or user insights that won't appear in the PRD or research docs. Skip if PRD and research already cover the full context.
**Format**: Markdown with TL;DR, Key Points, Decisions, Open Questions, and Raw Notes.
**Quality gate**: Every decision in the notes appears in Decisions. Questions are attributed to someone.
**Save to**: `output/00.notes/{NNN}.{YY}.{MM}.{DD}.{Slug}-Notes.md`

### Stage 1: PRD Intake

**Input**: A Product Requirements Document (Google Doc export, pasted text, or markdown file). Stage 0 notes may supplement.
**Output**: A structured PRD intake file with extracted requirements, success metrics, and constraints.
**Format**:
```
# {NNN}.{YY}.{MM}.{DD}.{Slug}-PRD

**Date**: YYYY-MM-DD
**Product Area**: [one-line]
**Status**: Draft | Active

## TL;DR
[2-3 sentences: what this product is trying to do and why]

## Product Goal
[The stated goal from the PRD]

## Success Metrics
- [measurable outcomes]

## User Problem
[The problem this product solves, in user terms]

## Requirements
- [each requirement as a bullet]

## Constraints
- [technical, business, or timeline constraints]

## Open Questions
- [questions from the PRD that are unresolved]

## Raw PRD
[full PRD content preserved verbatim]
```
**Quality gate**: Every stated requirement appears in `## Requirements`. Success metrics are explicit and measurable. Constraints are separated from requirements.

### Stage 2: Research Intake

**Input**: User research - interview transcripts, usability study recordings, or findings decks (slides exported to text/markdown).
**Output**: A structured research intake file with extracted findings, supporting quotes, and recommendations.
**Format**:
```
# {NNN}.{YY}.{MM}.{DD}.{Slug}-Research

**Date**: YYYY-MM-DD
**Research Type**: Interview | Usability Study | Findings Deck | Survey
**Participants**: [count and roles]
**Conducted by**: [researcher name]

## TL;DR
[2-3 sentences: the main takeaway from this research]

## Key Findings
- [each finding with severity: High / Medium / Low]

## Themes
[grouped patterns across participants]

## Supporting Quotes
> "[Direct quote]" -- Participant {N}, {Role}

## Pain Points
- [specific frustrations observed or stated]

## Unmet Needs
- [things participants wanted but couldn't get]

## Recommendations
- [what the research suggests doing]

## Raw Source
[full transcript or findings deck content preserved verbatim]
```
**Quality gate**: Every finding links to at least one supporting quote or data point. Pain points and unmet needs are distinct. No interpretation without evidence.

### Stage 3: Synthesis

**Input**: PRD intake (Stage 1) and one or more research intake docs (Stage 2) covering the same product area.
**Output**: A synthesis doc that cross-references requirements against research, surfaces gaps and tensions, identifies design opportunities, and extracts job stories from research.
**Format**: Markdown with sections for Validated Requirements, Conflicting Signals, Gaps, Job Stories, Design Opportunities, and Recommended Scope.
**Quality gate**: Every synthesis claim links explicitly to a PRD requirement or research finding by document reference. Gaps are named - not hinted at. Tensions are described with both sides. Every job story traces to a specific research finding or participant quote - no invented situations.

**Job Stories** are a named output of synthesis. They capture specific situations from research that trigger a user need:
> When [precise situation], I want to [motivation], so I can [expected outcome]

Job stories are distinct from JTBDs (which are strategic and broad) and CUJs (which are prescriptive). They sit between the two - situationally specific, grounded in observed reality. Multiple job stories feed into a single JTBD. Job stories inform CUJ writing in Stage 4.

### Stage 4: Strategy Document

**Input**: Synthesis doc (Stage 3).
**Output**: A strategy doc that defines scope, personas, CUJs, and deliverables.
**Format**: Markdown with sections for Scope, Personas, CUJ inventory, and Deliverables. Numbered for reference.
**Quality gate**: Every CUJ traces back to a specific synthesis finding. Personas reference real roles from research. Scope boundaries are explicit - what's in, what's out.
**Personas**: Run `skills/product-personas/SKILL.md` to define evaluation personas. Personas are role-based, grounded in research, and assigned to specific DQA quality dimensions. They live in the strategy doc and are loaded by Design Quality Assessment and Design Principles when those outputs are run.
**Optional - OOUX analysis**: When the product has complex object relationships or the IA is unclear, run `skills/hashi-designer/SKILL.md` (OOUX/ORCA) before or alongside journey mapping. Surfaces structural IA problems that user flows alone won't catch. Save to `output/04.strategy/{slug}-OOUX.md`.

### Stage 5: User Journey Map

**Input**: Strategy doc (Stage 4).
**Output**: A journey map with JTBD statements, CUJ statements, a 10-stage structure, persona rows, and technical grounding.
**Format**: Markdown. Per-stage detail sections covering user action, agent/system action, touchpoint, system calls, data in/out, failure mode, and duration.
**Structure**:
- JTBD statement (When I... I want to... So I can...)
- CUJ statement (specific, measurable)
- 10 stages from trigger through outcome, one detail section per stage
- Technical grounding: API calls, data objects, system interactions per stage
**Quality gate**: Every stage is fully populated. Technical grounding references real APIs or data structures. No stage is "TBD".

### Stage 6: Solution Generation

**Input**: Journey map (Stage 5) + synthesis job stories + product context + product surface map.
**Output**: Solution candidates for each job story across two innovation lenses by default (three with `--with-ai-ml-lens`), with a recommended direction for PDR-001.
**Saved to**: `output/05.solutions/{NNN}.{YY}.{MM}.{DD}.{Slug}-Solutions.md`
**Quality gate**: Every solution candidate is grounded in a job story. If the AI/ML lens runs, it must name specifically what the system observes or infers - not generic "AI improvements." The holistic check references the surface map and names specific adjacent surfaces. The recommended direction is carried into PDR-001.

**Two lenses (default):**
1. **Conventional** - what most products would build (baseline, rating: Incremental)
2. **Step Eliminator** - what would make the step unnecessary entirely (rating: Transformative)

**Third lens (opt-in — `--with-ai-ml-lens`):**
3. **AI/ML-Enabled** - what's only possible with machine learning or automation (rating: Innovative)

The chosen solution from this stage becomes the design direction that PDR-001 formalizes. If no surface map exists for the product, flag it and proceed with limited peripheral vision.

### Stage 7: PDR Chain (Product Design Records)

**Input**: Solution Generation (Stage 6) for design direction, plus journey map (Stage 5) and outputs of prior PDRs in the chain.
**Output**: A sequence of PDRs, each building on the last. See [PDR System](#pdr-system) below.
**Quality gate**: Per-PDR type. See [Quality Gates](#quality-gates).

This is the last shared stage. From here, artifacts feed into one or more workflows.

### Pipeline Outputs

These artifacts branch from the backbone. Each requires different upstream stages to be complete.

#### Feature Brief

**Requires**: Solution Generation (Stage 6) + Strategy (Stage 4). Product Metrics must be generated first — run `skills/product-metrics/SKILL.md` if a Metrics doc doesn't already exist. The Feature Brief embeds metrics in Section 6; generating the brief without metrics produces an incomplete document.
**Output**: `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-FeatureBrief.md`
**Skill**: `skills/feature-brief/SKILL.md`
**Quality gate**: Every feature traces to a job story. Every feature has an innovation rating, constraints, open creative space, and definition of success. Section 6 (Metrics) is present.

#### Research Plan

**Requires**: Feature Brief
**Output**: `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-ResearchPlan.md`
**Skill**: `skills/research-plan/SKILL.md`
**Required**: Yes — every pipeline run must produce a research plan before shipping. Skip only if the feature is purely incremental and explicitly noted as such.
**Quality gate**: Every assumption traces to a feature in the brief. Every assumption has a matched method with rationale. Success criteria include pass, partial, and fail thresholds. Transformative features have at least a concept test. Session guides are specific enough for someone unfamiliar with the project to moderate.

#### Figma Make Brief

**Requires**: PDR-004 WireframePlan (Stage 7). Content-design output is recommended — FMB uses it for exact copy strings if available, but can proceed without it.
**Output**: `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-FigmaMakePrompt.md`
**Skill**: `skills/figma-make-prompt/SKILL.md`
**Quality gate**: Every screen in PDR-004 has a screen block. Every state has a state block. Every content string is exact or flagged `[SUGGESTED]`. Every interaction has a defined result state.

#### Case Study

**Optional**: Run with `--with-case-study`. Skip by default — it is the most token-intensive pipeline output. Run when a stakeholder presentation is needed.
**Requires**: Completed pipeline through Solution Generation (Stage 6). Runs product-metrics if not yet generated.
**Output**: Two artifacts: (1) `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-CaseStudy.md` (markdown source), (2) `showcase/showcases/{slug}-case-study/config.ts` + built single-file HTML copied to `output/08.showcases/`
**Skill**: `skills/case-study/SKILL.md`
**Quality gate**: Every slide headline is a declarative statement. Every claim traces to a pipeline artifact. Solutions section includes the chosen solution and at least one alternative.

#### Showcase

**Requires**: PDR-004 WireframePlan (Stage 7)
**Output**: `output/08.showcases/{slug}.html`
**Build**: Showcase Workflow (see below) — Storybook stories → `just showcase-build`
**Quality gate**: Every story in PDR-004's spec has a corresponding `.stories.tsx`. Stories render without errors in Storybook. Built HTML opens in a browser with no network requests.

#### Content Design

**Requires**: PDR-004 WireframePlan (Stage 7). Showcase HTML improves coverage but is not required. This output is a prerequisite for Figma Make Brief.
**Output**: `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-ContentAssessment.md`
**Skill**: `skills/content-design/SKILL.md`
**Quality gate**: All 4 dimensions evaluated. Every failure cites the exact copy from the artifact. Rewrites provided only when domain context is sufficient — "Insufficient context" stated where it is not. Top 3 highest-ROI rewrites present.
**Optional**: Part of evaluation mode (`--with-evals`). The pipeline runs without it — FMB proceeds using PDR-004 copy directly. When run, update Storybook fixture data with rewritten copy before rebuilding the Showcase. Surfaces as a tab in the deliverables hub and feeds into the Case Study's Decisions & Tradeoffs section.

#### Product Metrics

**Requires**: Strategy doc (Stage 4) + Synthesis (Stage 3). Can run standalone from a product description.
**Output**: `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-Metrics.md`
**Skill**: `skills/product-metrics/SKILL.md`
**Note**: Auto-runs as a Case Study dependency if not yet generated.
**Quality gate**: All 6 categories have entries. Every metric specific to this product — no generic suggestions. Categories with fewer than 5 metrics state what additional context is needed.

#### Recommendation Defense (`--with-rigor`)

**Optional**: Part of `--with-rigor` mode. Pipeline runs without it.
**Requires**: Solutions doc (Stage 6) + all 4 Alternative Approaches generated.
**Output**: `## Recommendation Defense` section appended to the solutions doc (not a separate file).
**Quality gate**: Assumption inventory present (at least 3 assumptions stated). Per-alternative justification covers all 4 alternatives. Every major decision cites a specific synthesis finding. Solutions doc does not advance to PDR-001 without this section when `--with-rigor` is active.

#### Design Quality Assessment

**Optional**: Part of evaluation mode (`--with-evals`). When `--with-rigor` is active, also runs in early mode at PDR-004 — see `skills/design-quality-assessment/SKILL.md` Early Mode section.
**Requires**: PDR-004 WireframePlan (Stage 7) for early mode. Showcase HTML improves coverage but is not required for retrospective mode. Load personas from `output/04.strategy/{slug}-Strategy.md` before running.
**Output**: `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-DesignAssessment.md` (retrospective mode only — early mode output is embedded in PDR-004)
**Skill**: `skills/design-quality-assessment/SKILL.md`
**Quality gate**: All 5 dimensions evaluated. Every observation tied to a named element, interaction, or state in the artifact. Dimensions with insufficient evidence state so explicitly. Disagreement Map, Structural Flaw, 20% Simplification, and Strategic Recommendation all present.

#### Design Principles

**Optional**: Part of evaluation mode (`--with-evals`). When `--with-rigor` is active, also runs in early mode at PDR-001 — see `skills/design-principles/SKILL.md` Early Mode section.
**Requires**: An observable artifact for retrospective mode. For early mode (`--with-rigor`), runs against candidate architecture patterns at PDR-001 before committing.
**Output**: `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-DesignPrinciples.md` (retrospective mode only — early mode output is embedded in PDR-001)
**Skill**: `skills/design-principles/SKILL.md`
**Quality gate**: All 6 principles scored. Every score grounded in something observable — not inferred. Principle 5 (Trusted Partner) flagged as advisory.

---

## Workflows

Workflows are build tools that consume pipeline artifacts and produce deliverables. Each workflow has its own directory, dependencies, and build process. New workflows can be added without changing the pipeline.

### Showcase Workflow

Turns PDR-004 (WireframePlan) into an interactive single-file HTML presentation with wireframes and design annotations.

**Directories**: `storybook/` (Storybook config, stories, tokens) + `showcase/` (Vite single-file builder)

#### Storybook Stories

**Input**: PDR-004 (WireframePlan type) - file manifest, fixture data, story specs.
**Output**: `.stories.tsx` files implementing each wireframe spec as a Storybook story.
**Location**: Stories go in `storybook/stories/wireframes/`. Fixture data lives in co-located `_*-fixtures.ts` files.
**Format**: CSF3 format. One story file per component or view. Fixture data imported from co-located fixture files matching PDR-004's data contracts.
**State count**: One state per showcase section — the resolution state (completed or end condition). Do not write starting or in-progress states.
**Build**: Run `cd storybook && npm install && npm run storybook` or `just storybook` to preview. Port 6007.
**Quality gate**: Every story in PDR-004's spec has a corresponding `.stories.tsx`. Fixture data matches PDR-004's contracts exactly. Stories render without errors in Storybook.

#### Showcase HTML

**Input**: Storybook stories.
**Output**: Single-file HTML built via Vite with `vite-plugin-singlefile`. Interactive, offline-capable. No external dependencies.
**Location**: Showcase source lives in `showcase/showcases/{feature-slug}/`. Built output goes to `showcase/dist/`.
**Build**: Run `cd showcase && npm run dev` for development or `cd showcase && npm run build` for production. Alternatively: `just showcase-dev` or `just showcase-build`.
**Quality gate**: `just showcase-build` completes without errors. Built HTML opens in a browser with no network requests. All interactions work. Built HTML is automatically copied to `output/08.showcases/`.

#### Alt Mocks (opt-in)

**Input**: Solutions doc (with Alternative Approaches A–D) + existing story files.
**Output**: `storybook/stories/wireframes/{Slug}-AlternativeStates.stories.tsx` (new), updated showcase config with alt pills wired in, rebuilt showcase HTML.
**Skill**: `skills/alt-mocks/SKILL.md`
**Default**: Not included. The default hub's Alternatives tab (written, parsed from solutions doc) covers all four alternative concepts as text. Add `--with-alt-mocks` to generate visual alt wireframes (A+C per section). Add `--all-alts` to generate all four (A, B, C, D). Skipped in `--showcase-only` mode.
**When to use**: When visual comparison of alternatives alongside the showcase is needed — presentations, stakeholder reviews, or any run where the alt concepts need to be seen rather than read.
**Timing**: Run after story files are written, before `just showcase-build`. Can also run after the fact against an existing pipeline run.
**Quality gate**: 4 alt story exports per showcase section, all render without errors. Alt pills appear in the showcase with `—` prefix and purple dashed-border styling. Annotations updated per section.

#### Showcase-Only Hub (`--showcase-only`)

**Input**: Built showcase HTML + solutions doc (with Alternative Approaches A–D).
**Output**: `output/{NNN}.{YY}.{MM}.{DD}.{Slug}-ShowcaseHub.html` — a 2-tab hub (Showcase + Alternatives).
**Build**: `just showcase-hub <Slug> [<seq>]`
**When to use**: When the goal is a visual as fast as possible. Skips alt mocks, Feature Brief, Metrics, eval tabs, and "How This Works" tab.

**PDR-WireframePlan in this mode**: spec 1 resolution state per section only — the feature working at its end condition. Do not spec starting or in-progress states. Do not add an `alts` array or alt state keys to the showcase config.

**Alternatives tab**: parsed from the solutions doc at build time — all four alternatives (A–D), same card format as `build-alternatives.js`. The solutions doc still generates all four alternatives; only the showcase itself is minimal.

**Quality gate**: `just showcase-hub <Slug>` completes without errors. Both tabs render. Showcase iframe loads. Alternatives tab shows all alternatives present in the solutions doc.

### Adding a New Workflow

To add a workflow:

1. Create a directory at the project root (e.g., `my-workflow/`).
2. Add its own `package.json` and build config.
3. Consume pipeline artifacts from `output/` or PDR specs directly.
4. Add build recipes to the `justfile`.
5. Document the workflow in this section.

---

## PDR System

PDRs are the core design artifact. They form an explicit dependency chain - each one declares what it depends on and what it produces.

### Numbering

Format: `{NNN}.{YY}.{MM}.{DD}.PDR-{Type}-{Subject}.md`

- `NNN`: Zero-padded three-digit number. Sequential within the repo.
- `YY.MM.DD`: Date the PDR was created.
- `Type`: The PDR type (see below).
- `Subject`: The specific subject.

Examples:
- `001.26.03.19.PDR-Architecture-CheckoutFlow.md`
- `002.26.03.19.PDR-Scenario-GuestCheckout.md`
- `003.26.03.19.PDR-JourneyMap-CheckoutFlow.md`
- `004.26.03.19.PDR-WireframePlan-CheckoutFlow.md`

### Types

| Type | Purpose | Key Sections |
|------|---------|-------------|
| **Architecture** | Design pattern, component responsibilities, rollback, specialist hooks | Problem, Pattern, Journey Flow, Editability, Rollback |
| **Scenario** | Concrete user interaction script against a specific context | Context table, stage-by-stage script with exact payloads |
| **JourneyMap** | Data contracts, state machine, service dependencies, timing budget | Data contracts, state transitions, service map, timing budget |
| **WireframePlan** | File manifest, fixture data, story specs, QA checklist | Component inventory, fixture JSON, story specs, Storybook conventions |

### Front-matter

Every PDR starts with:
```markdown
# PDR-{NNN}: {Human-Readable Title}

**Status**: Proposed | Active | Implemented | Superseded
**Date**: YYYY-MM-DD
**Author**: {Name}
**Depends on**: [{filename}](relative-link), [{filename}](relative-link)
```

`Depends on` is mandatory. A PDR with missing or broken dependency links does not pass review.

### Dependency Rules

**Default (two PDRs):**
1. Architecture PDRs depend on journey maps (from `output/04.strategy/`) and the solutions doc.
2. WireframePlan PDRs depend on the Architecture PDR.

**With `--with-full-pdrs` (four PDRs):**
1. Architecture PDRs depend on journey maps and the solutions doc.
2. Scenario PDRs depend on the Architecture PDR they instantiate.
3. JourneyMap PDRs depend on the Scenario PDR (they formalize its data flows).
4. WireframePlan PDRs depend on the JourneyMap PDR.

**Always:**
- No circular dependencies. The graph is a DAG.
- If you need to revise an upstream PDR, create a new version — don't silently edit a published one.

---

## Dependency Graph

```
output/01.prd/001.*.md ──────────────────┐
output/02.research/001.*.md ─────────────┤
output/02.research/002.*.md ─────────────┤
                                          ▼
                    output/03.synthesis/001.*-Synthesis.md
                                          │
                                          ▼
                    output/04.strategy/001.*-Strategy.md
                                          │
                                          ▼
                    output/04.strategy/002.*-JourneyMap.md
                                          │
                                          ▼
                    output/05.solutions/001.*-Solutions.md
                                          │
                    ┌─────────────────────┤
                    ▼                     ▼
  output/07.briefs/*-FeatureBrief.md    output/06.pdrs/001.*PDR-Architecture*.md
                                          │
                                          │ (default)
                                          ├─────────────────────────────────────┐
                                          │                                     │ (--with-full-pdrs)
                                          │                                     ▼
                                          │                         output/06.pdrs/002.*PDR-Scenario*.md
                                          │                                     │
                                          │                                     ▼
                                          │                         output/06.pdrs/003.*PDR-JourneyMap*.md
                                          │                                     │
                                          ▼                                     ▼
                                        output/06.pdrs/004.*PDR-WireframePlan*.md
                                          │
                             ┌────────────┼────────────┐
                             ▼            ▼            ▼
                    Figma Make Brief  Showcase     Case Study
                    (07.briefs/)     (08.showcases/) (07.briefs/ → 08.showcases/)
```

---

## Getting Started

Start at the latest stage that already has a completed artifact.

| You have... | Start at | First action |
|-------------|----------|-------------|
| Raw conversations or meeting notes | Stage 0 | Process notes (`templates/notes-intake.template.md`) |
| Nothing formal | Stage 1 | Paste a PRD |
| A PRD | Stage 2 | Add research (transcript or findings deck) |
| PRD + research | Stage 3 | Write a synthesis doc |
| A synthesis doc | Stage 4 | Write a strategy doc with CUJs and personas (`skills/product-personas/`) |
| A strategy doc with complex IA | Stage 4 (optional) | Run OOUX analysis (`skills/hashi-designer/`) before journey mapping |
| A strategy doc | Stage 5 | Build the journey map |
| A journey map | Stage 6 | Generate solutions (`skills/solution-generation/`) |
| Solution candidates | Stage 7 | Write PDR-001 (Architecture) |
| An Architecture PDR | Stage 7 | Write PDR-004 (WireframePlan) — default path |
| An Architecture PDR + `--with-full-pdrs` | Stage 7 | Write PDR-002 (Scenario) → PDR-003 (JourneyMap) → PDR-004 (WireframePlan) |
| A WireframePlan PDR | Workflow | Pick a workflow (e.g., Showcase: `just storybook`) |
| Storybook stories | Workflow | Build showcase HTML (`just showcase-build`) |
| Storybook stories + solutions doc with alternatives | Workflow (opt-in) | Add alt wireframes (`skills/alt-mocks/`) — use `--with-alt-mocks` flag; `--all-alts` for all four. Run before `just showcase-build`. |
| Solution Generation + Strategy | Output | Generate a Feature Brief (`skills/feature-brief/`) |
| PDR-004 WireframePlan (or Showcase HTML) | Output | Run content design assessment (`skills/content-design/`) — optional, recommended before Figma Make Brief |
| Strategy doc (Stage 4) + Synthesis (Stage 3) | Output | Run product metrics (`skills/product-metrics/`). Auto-runs before Case Study. |
| PDR-004 (+ content-design output if available) | Output | Generate a Figma Make Prompt (`skills/figma-make-prompt/`) |
| Completed pipeline through Stage 6 | Output (opt-in) | Generate a Case Study (`skills/case-study/`) — use `--with-case-study` flag |
| PDR-004 WireframePlan (or Showcase HTML) | Output | Run a Design Quality Assessment (`skills/design-quality-assessment/`) |
| Any observable artifact | Output | Score against Design Principles (`skills/design-principles/`) — standalone or after DQA |
| Any observable artifact | Output | Run all three evals in sequence (`skills/holistic-eval/`) — replaces running content-design, DQA, and design-principles individually |
| Completed pipeline + design artifact | Output (opt-in) | Run a Design Gap Analysis (`skills/design-gap-analysis/`) — cross-references design against synthesis, strategy, and surface map |
| Completed pipeline + story files | Output (opt-in) | Add alt mocks post-pipeline (`skills/more-alts/`) — A+C default, all four with `--all-alts` |

If you're joining mid-stream: read the dependency chain top-down. Start at the synthesis doc, skim the strategy and journey map, then read every PDR in order. The PDR chain is designed to be self-contained.

---

## Quality Gates

Nothing advances to the next stage without passing its gate.

### Pipeline Gates

#### PRD Intake -> Research Intake
- [ ] Every stated requirement is captured in `## Requirements`
- [ ] Success metrics are explicit and measurable
- [ ] Raw PRD is preserved verbatim

#### Research Intake -> Synthesis
- [ ] Every finding links to at least one supporting quote or data point
- [ ] Pain points are specific (not "users are frustrated")
- [ ] Unmet needs are distinct from pain points

#### Synthesis -> Strategy
- [ ] Every synthesis claim cites a source document
- [ ] Gaps between PRD and research are named
- [ ] Conflicting signals are described with both sides
- [ ] Every job story traces to a specific research finding or participant quote
- [ ] Job stories describe real triggering situations - not generalizations
- [ ] If no situational triggers appear in the research, the section states why and what research would surface them - it is never left blank or filled with invented stories

#### Strategy -> Journey Map
- [ ] CUJs are specific and measurable (not "improve the experience")
- [ ] Every persona maps to a real role from research
- [ ] Scope boundaries are explicit

#### Journey Map -> Solution Generation
- [ ] All stages populated - no TBD cells
- [ ] Technical grounding references real APIs/services
- [ ] Every persona has at least one unique action per stage

#### Solution Generation -> PDR-001 (Architecture)
- [ ] Every solution candidate maps to a specific job story
- [ ] The step eliminator lens is attempted for every job story - if not viable, states why
- [ ] If `--with-ai-ml-lens` is active: the AI/ML lens names what the system specifically observes, learns, or infers
- [ ] Holistic check references the surface map and names adjacent surfaces

#### PDR-001 complete (both paths — default and `--with-full-pdrs`)
- [ ] Problem statement uses JTBD format
- [ ] Design pattern is named and described
- [ ] Component responsibilities are explicit per journey stage
- [ ] Rollback behavior is defined for every mutating operation

#### PDR-002 complete — `--with-full-pdrs` only
- [ ] Context table specifies exact user environment
- [ ] Every stage has a user action and a system response
- [ ] Payloads are concrete (real field names, realistic values)

#### PDR-003 complete — `--with-full-pdrs` only
- [ ] Data contracts have TypeScript-style type definitions
- [ ] State machine covers happy path and at least two error paths
- [ ] Service dependencies are listed with protocol
- [ ] Timing budget accounts for every stage

### Showcase Workflow Gates

#### PDR-004 -> Storybook Stories
- [ ] File manifest lists every component file to create
- [ ] Fixture data is valid JSON matching the data contracts
- [ ] Every story has a spec (description, props, expected behavior)
- [ ] QA checklist exists
- [ ] `just storybook` runs without build errors

#### Storybook -> Showcase HTML
- [ ] All stories render without console errors
- [ ] Fixture data matches PDR-004 contracts exactly
- [ ] `just showcase-build` completes without errors
- [ ] Built HTML opens in browser with no network requests
- [ ] Built HTML automatically copied to `output/08.showcases/`

### Output Gates

#### Content Design
- [ ] All 4 dimensions evaluated
- [ ] Every failure cites the exact copy from the artifact - no abstract critique
- [ ] Rewrites provided only where domain context is sufficient - "Insufficient context" stated where it is not
- [ ] Top 3 highest-ROI rewrites present

#### Product Metrics
- [ ] All 6 categories have entries
- [ ] Every metric is specific to this product - no generic suggestions that apply to any product
- [ ] Categories with fewer than 5 metrics state what additional context is needed
- [ ] Outcome metrics trace to the product's stated business goals

#### Design Quality Assessment
- [ ] All 5 dimensions evaluated
- [ ] Every observation tied to a specific element, interaction, or state in the artifact - no generic UX advice
- [ ] Dimensions with insufficient evidence state so explicitly
- [ ] Disagreement Map, Structural Flaw, 20% Simplification, and Strategic Recommendation all present
- [ ] Strategic recommendation is one of: Ship as-is, Iterate, Simplify, Re-architect, Kill feature

#### Design Principles
- [ ] All 6 principles scored
- [ ] Every score grounded in something observable — not inferred behavior
- [ ] Principle 5 (Trusted Partner) flagged as advisory
- [ ] Principles with insufficient evidence state what would need to be visible to score them

---

## File Organization

All pipeline output uses the naming convention `{NNN}.{YY}.{MM}.{DD}.{Doc-Name}.md`.

```
design-second-brain/
├── AGENTS.md               ← canonical agent instructions
├── CLAUDE.md               ← Claude Code entry point
├── PROCESS.md              ← you are here
├── justfile                ← task runner recipes
├── templates/              ← stage templates (read-only)
├── skills/                 ← design skills (loaded by path)
├── context/                ← product context files
├── output/                 ← pipeline artifacts
│   ├── 00.notes/           ← Stage 0: optional notes intake
│   ├── 01.prd/             ← Stage 1: PRD intake
│   ├── 02.research/        ← Stage 2: research intake
│   ├── 03.synthesis/       ← Stage 3: synthesis docs
│   ├── 04.strategy/        ← Stage 4-5: strategy docs and journey maps
│   ├── 05.solutions/       ← Stage 6: solution generation output
│   ├── 06.pdrs/            ← Stage 7: product design records
│   ├── 07.briefs/          ← Output: feature briefs, Figma Make briefs, case study markdown
│   └── 08.showcases/       ← Output: built single-file HTML (showcase, case study)
│
│   Workflows
│   ────────
├── storybook/              ← Showcase workflow: Storybook config, stories, tokens
│   ├── .storybook/
│   ├── stories/
│   │   └── wireframes/
│   ├── tokens/
│   └── package.json
├── showcase/               ← Showcase workflow: Vite single-file HTML builder
│   └── showcases/
│
│   (future workflow directories go here)
│
```

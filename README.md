# Designer Day Zero

Most design work involves the same thinking every time — understanding the problem, mapping users, identifying jobs to be done, generating solutions, documenting decisions. Design Second Brain externalizes that thinking into a repeatable pipeline with the frameworks, quality checks, and output templates baked in.

You bring a PRD and research. The pipeline produces a feature brief, a wireframe showcase, and a written alternatives comparison — ready to share.

---

## What goes in

- A PRD (Google Doc export, pasted text, or markdown file)
- User research (interview transcripts, findings decks, usability studies) — optional but improves every stage
- Meeting notes or stakeholder conversations — optional pre-processing step

## What comes out (default run)

| Artifact | What it is |
|----------|------------|
| **Feature Brief** | Per-feature solution direction, rationale, constraints, quality bar, and success metrics — one doc covering all features in scope |
| **Wireframe Showcase** | Single-file interactive HTML — each section shows the recommended solution in its end state |
| **Alternatives tab** | Written comparison of four alternative directions (two grounded, two ambitious) — parsed from the solutions doc, no extra cost |
| **Deliverables hub** | Three-tab HTML wrapper: Feature Brief + Showcase + Alternatives |

Supporting artifacts produced along the way: PRD intake, research intake, synthesis, strategy doc, journey map, solutions doc, PDR chain (Architecture → Scenario → JourneyMap → WireframePlan), product metrics.

---

## The pipeline

```
PRD + Research (+ optional Notes)
         │
    Stage 1: PRD Intake
         │
    Stage 2: Research Intake
         │
    Stage 3: Synthesis
         │
    Stage 4: Strategy
         │
    Stage 5: Journey Map
         │
    Stage 6: Solution Generation
         │
    Stage 7: PDR Chain (001 → 002 → 003 → 004)
         │
    ─────┬──────────────────────────────────
         │
    Storybook Stories → Showcase Build
         │
    Feature Brief (+ Metrics)
         │
    Deliverables Hub (just showcase-hub)
```

Each stage has a template in `templates/` and quality gates in `PROCESS.md`.

---

## Pipeline modes

| Mode | What it produces |
|------|-----------------|
| **Default** (no flag) | Feature Brief + Showcase (recommended only) + Alternatives tab |
| `--showcase-only` | Showcase + Alternatives tab. No Feature Brief. Fastest visual output. |
| `--reasoning-only` | Stops at solutions doc. No PDR chain, no wireframes. |
| `--reasoning-plus` | Full PDR chain + Feature Brief. No wireframes. |
| `--with-alt-mocks` | Adds visual alt wireframes (A+C) alongside the recommended showcase |
| `--with-rigor` | Recommendation defense + principles filter at PDR-001 + DQA criteria at PDR-004 |
| `--with-evals` | Retrospective assessment: content-design → DQA → design-principles |
| `--with-case-study` | Stakeholder deck as single-file HTML (most token-intensive, opt-in) |

---

## Skills

Skills are reusable capabilities the agent loads on demand. They're not tools — they're frameworks with instructions for how to apply them. Each skill lives in `skills/{name}/SKILL.md`.

| Skill | What it does |
|-------|-------------|
| `solution-generation` | 2 innovation lenses per job story: Conventional (Incremental) + Step Eliminator (Transformative). Add `--with-ai-ml-lens` for a third. |
| `alt-mocks` | Visual alt wireframes (A+C) wired into the showcase as alt pills. Opt-in: `--with-alt-mocks`. |
| `feature-brief` | All features in one doc — solution direction, constraints, open creative space, success bar, metrics |
| `product-metrics` | 5 metrics across 6 categories (Health, Usage, Adoption, Satisfaction, Ecosystem, Outcome). Runs before Feature Brief. |
| `research-plan` | Actionable validation plan — ranked assumptions, matched methods, screener, session guide |
| `figma-make-prompt` | Machine-readable spec for Figma Make or equivalent AI design tools |
| `case-study` | Deck-like stakeholder artifact built as single-file HTML. Opt-in: `--with-case-study`. |
| `design-quality-assessment` | 5-dimension design evaluation with per-dimension scores (1–10) |
| `design-principles` | 6-principle scoring matrix (0–1–2 per principle) |
| `content-design` | UI copy evaluation — labels, CTAs, error states, empty states — with rewrite layer |
| `holistic-eval` | Runs content-design → DQA → design-principles in sequence |
| `hashi-designer` | OOUX object mapping + UXDR lightweight decision record |
| `product-personas` | Persona framework (User / Buyer / Champion roles). Loaded implicitly at Stage 4. |
| `design-gap-analysis` | Cross-references a design artifact against synthesis, strategy, and surface map |
| `more-alts` | Post-pipeline: add alt wireframes to an existing showcase without re-running the pipeline |

---

## Product context

Product-specific knowledge lives in `context/`:

- `context/{product}.md` — what the product is, core concepts, operator workflows, evaluation implications
- `context/{product}-surfaces.md` — surface map for solution generation's holistic check

When running the pipeline for a new product, create both files first. Without a surface map, solutions are evaluated in isolation. Follow the structure of `context/vault.md` and `context/vault-surfaces.md`.

---

## Setup

Requires Node.js 18+.

```bash
./setup.sh
```

Open the workspace in your AI agent. Point it at `AGENTS.md` (works with any agent) or `CLAUDE.md` (Claude Code auto-reads it).

---

## Build commands

| Command | What it does |
|---------|-------------|
| `just showcase-hub <Slug> [<seq>]` | Build the 3-tab deliverables hub (Feature Brief + Showcase + Alternatives) |
| `just showcase-build` | Build the wireframe showcase to single-file HTML |
| `just showcase-dev` | Vite dev server for live showcase iteration |
| `just storybook` | Launch Storybook wireframe preview (port 6007) |
| `just alternatives-build` | Build the alternatives one-pager from solutions doc |
| `just reset` | Clear all pipeline output, keep folder structure |

---

## Model-agnostic

Works with any AI agent:

| Tool | How to start |
|------|-------------|
| **Claude Code** | Drop the folder in — reads `CLAUDE.md` automatically |
| **Cursor / Windsurf / Zed** | Add `AGENTS.md` to your rules or context file |
| **Any other agent** | Open the project folder and say: _"Read `RUN.md` first, then ask me for a PRD."_ |

`RUN.md` is the step-by-step run guide — stages, skill invocations, build commands. `AGENTS.md` is the full behavior reference. On Claude Code, `CLAUDE.md` routes agents to both automatically.

---

## Reference

| File | What it is |
|------|------------|
| [`QUICKSTART.md`](./QUICKSTART.md) | **Start here if you're a human** — what to prepare, what to say, what you'll have at the end |
| [`RUN.md`](./RUN.md) | **Start here if you're an agent** — inputs, stage sequence, skill invocation, build commands |
| [`AGENTS.md`](./AGENTS.md) | Full behavior reference — skill definitions, pipeline modes, writing rules, quality gates |
| [`PROCESS.md`](./PROCESS.md) | PDR system, output format specs, Getting Started dependency table |
| [`skills/`](./skills/) | All skill source files |
| [`context/`](./context/) | Product context and surface maps |
| [`templates/`](./templates/) | Stage templates (read-only) |

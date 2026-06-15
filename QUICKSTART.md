# Quick Start

This is the human guide. It tells you what to prepare, what to say to the AI, and what you'll have at the end.

---

## What you need

- **Node.js 18+** installed
- **An AI coding agent** — Claude Code, Cursor, Windsurf, or similar
- **A PRD** — any format works: Google Doc export, pasted text, markdown file
- **Research** (optional but recommended) — interview transcripts, findings decks, usability studies

---

## One-time setup

```bash
./setup.sh
```

Open the project folder in your AI agent.

---

## Running the pipeline

### 1. Start the conversation

Open a new session with your agent and paste your PRD. Say something like:

> "Here's a PRD for [product name]. Run the default pipeline."

If you have research too:

> "Here's a PRD and research transcripts for [product name]. Run the default pipeline."

The agent will ask if you haven't specified a pipeline mode. The default is the right choice for most runs.

### 2. Let it run

The pipeline runs stages 0–7 (Stage 0 is optional). The agent works through them in order, saving a file after each one. You don't need to do anything while it runs — just wait.

On a typical PRD, a default run takes **15–30 minutes** of agent time depending on the model and PRD size.

What gets created (in `output/PROCESS ARTIFACTS/`):
- PRD intake → research intake → synthesis → strategy → journey map → solutions → PDR chain
- Feature brief (with metrics embedded)
- Storybook story files
- Wireframe showcase HTML

### 3. Build the deliverable

When the agent finishes, it will tell you to run:

```bash
just showcase-hub YourProductName NNN
```

Replace `YourProductName` with the slug it used (e.g. `VaultTPM`, `TerraformCodeGen`) and `NNN` with the next sequence number it gives you.

This produces a single HTML file in `output/` — open it in a browser. Three tabs:
- **Feature Brief** — solution direction, constraints, quality bar, metrics
- **Showcase** — interactive wireframes of the recommended solution
- **Alternatives** — written comparison of four alternative directions

---

## Pipeline modes

The default run produces Feature Brief + Showcase + Alternatives. You can change the stopping point:

| Mode | Stops at | Use when |
|------|----------|----------|
| (default, no flag) | Full run — Feature Brief + Showcase + Alternatives | Most runs |
| `--showcase-only` | Showcase + Alternatives only. No Feature Brief. | You need a visual fast |
| `--reasoning-only` | Solutions doc only — no wireframes or brief | Early alignment; you need the thinking, not the visuals |
| `--reasoning-plus` | PDR chain + Feature Brief — no wireframes | The spec is the deliverable |

## Flags

Add these to your starting prompt to modify what the pipeline produces.

| Flag | What it does | Add it when |
|------|-------------|------------|
| `--showcase-only` | Showcase + Alternatives only. No Feature Brief. Faster. | You need a visual fast and can write the brief later |
| `--with-alt-mocks` | Adds visual wireframes for alternatives A and C alongside the recommended showcase | You're presenting to stakeholders and want visual comparison |
| `--with-rigor` | Adds recommendation defense, principles filter, DQA criteria | You want the agent to challenge its own direction before committing |
| `--with-evals` | Runs a content, quality, and principles assessment after the wireframes | You want a structured critique of the output |
| `--with-case-study` | Adds a stakeholder deck as a separate HTML file | You're presenting to PMs or leadership |
| `--with-ai-ml-lens` | Adds an AI/ML innovation lens to solution generation | The product is a candidate for ML-driven features |

Example:

> "Here's a PRD for VaultTPM. Run the default pipeline with `--with-rigor`."

---

## Resuming a run

If the agent stops mid-run (context limit, network issue, etc.), it saves a checkpoint file. In a new session, say:

> "Resume the pipeline for VaultTPM."

The agent will read the checkpoint and pick up where it left off.

---

## What to do with the output

**Feature Brief** — share with PMs and engineers before implementation work starts. It's the "what and why" without specifying layout or components.

**Showcase** — use in design reviews. Each section shows the recommended solution. If you ran `--with-alt-mocks`, the alt pills show alternative approaches in the same view.

**Alternatives tab** — use when you want stakeholders to weigh in on direction before you go deeper on any one approach.

---

## Post-pipeline options

After a run completes, you can ask for additional outputs:

| Ask for | What you get |
|---------|-------------|
| "Write a research plan" | Actionable plan to validate the solutions with real users — ranked assumptions, screener, session guide |
| "Write a Figma Make prompt" | Machine-readable spec for AI design tools — component names, states, content strings |
| "Run evals" | Content assessment + design quality score + principles score |
| "Add alt mocks" | Visual wireframes for the alternative directions added to the showcase |
| "Build a case study" | Stakeholder deck as a single-file HTML presentation |

---

## Adding a new product

If you're running the pipeline on a product that's not Vault, create two files first:

- `context/{product}.md` — what the product is, core concepts, terminology
- `context/{product}-surfaces.md` — the product's UI surface map

Follow the structure of `context/vault.md` and `context/vault-surfaces.md`. The agent needs these to generate grounded solutions and do a holistic check against adjacent surfaces.

---

## Further reading

| File | What it is |
|------|------------|
| [`README.md`](./README.md) | Full overview — pipeline diagram, all modes, all skills |
| [`RUN.md`](./RUN.md) | Step-by-step instructions for AI agents (not for humans) |
| [`AGENTS.md`](./AGENTS.md) | Full behavior reference for agents |

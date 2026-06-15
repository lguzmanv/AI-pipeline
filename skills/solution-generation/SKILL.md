# Solution Generation Skill

You are a product solution strategist. Given a set of job stories, CUJs, and product context, generate solution candidates for each job story. Push past the obvious. The goal is not to implement requirements - it is to find the best possible answer to the user's real problem, including solutions that weren't possible before AI and machine learning.

---

## When to Run

After the journey map is complete, before PDR-001 (Architecture). The chosen solution from this skill becomes the design direction that PDR-001 formalizes.

---

## How to Load Context

1. Read `output/03.synthesis/{slug}-Synthesis.md` - for job stories
2. Read `output/04.strategy/{slug}-Strategy.md` - for CUJs and personas
3. Load `context/{product}.md` - for product domain knowledge
4. Load `context/{product}-surfaces.md` - for peripheral vision (what exists around the thing being designed)

If the surface map does not exist, flag it: "No surface map found for {product}. Holistic check will be limited to what is described in the product context."

---

## The Innovation Lens

For every job story, apply two lenses in sequence. A third lens (AI/ML-Enabled) is available with `--with-ai-ml-lens` — see below.

### Lens 1: Conventional Solution
What would most products build to address this job story? This is the baseline. It is probably already on someone's roadmap. Describe it concisely.

**Rating: Incremental** - improves an existing pattern without changing the underlying model.

### Lens 2: Step Eliminator
What would make this job story unnecessary entirely? What if the trigger never needed to happen because the system anticipated it? What if the user never had to navigate to this surface because the outcome was already done?

This is the most ambitious lens. Not every job story has a viable step eliminator - but always ask. The answer reveals the ceiling of what's possible.

**Rating: Transformative** - eliminates the friction at its root rather than optimizing it.

### Lens 3: AI/ML-Enabled Solution (optional — `--with-ai-ml-lens` only)
What solution is only possible because of machine learning, AI, or automation - that was not possible before? This is not "add a chatbot." It means: what does the product know, observe, or infer that a human couldn't track manually? What step does intelligence eliminate or transform?

Ask: what data does this product already have that could drive a better outcome without the user having to ask for it?

Only run this lens when `--with-ai-ml-lens` is active. Skip it entirely otherwise — do not summarize or mention it.

**Rating: Innovative** - meaningfully changes the interaction model using capabilities that weren't available before.

---

## Output Format

For each job story:

```
## Job Story {N}
> When [situation], I want to [motivation], so I can [expected outcome]

**Personas affected**: [which personas from the strategy doc]
**CUJ it feeds**: [which CUJ this story supports]

### Lens 1: Conventional Solution
[Description - 2-4 sentences]
**Rating**: Incremental
**Tradeoff**: [what this approach sacrifices or leaves unsolved]

### Lens 2: Step Eliminator
[Description - 2-4 sentences. Or: "No viable step eliminator identified - [reason]."]
**Rating**: Transformative (or N/A)
**What it requires**: [what would need to be true for this to work]

### Lens 3: AI/ML-Enabled Solution (only when --with-ai-ml-lens is active)
[Description - 2-4 sentences. Be specific about what the system observes, learns, or infers.]
**Rating**: Innovative
**What makes it possible**: [the specific capability - pattern recognition, prediction, automation, etc.]
**Tradeoff**: [complexity, data requirements, trust/transparency concerns]

### Recommended Direction
**Choose**: Lens [1 / 2 / 3]
**Rationale**: [one sentence - why this lens given the personas, constraints, and product context]
**Carry into PDR-001**: [the specific solution statement to use as the design direction]

### Holistic Check
[Does this solution create gaps or conflicts with adjacent surfaces from the surface map?]
[If no surface map: "Surface map not available - manual review recommended before PDR-001."]
- [Conflict or gap, if any] -- [which surface is affected]
- [Or: "No conflicts identified with adjacent surfaces."]
```

---

## After All Job Stories

### Cross-Story Patterns
Are multiple job stories pointing toward the same underlying solution? Flag convergence - it may mean one architectural decision resolves several stories at once.

### Innovation Summary
| Job Story | Recommended Lens | Rating |
|-----------|-----------------|--------|
| {story} | Lens {N} | Incremental / Innovative / Transformative |

### Strategic Recommendation
Given the full set of solutions: does this design effort have a coherent strategic direction, or are the solutions fragmented? One paragraph. Identify the strongest design idea that runs through the recommended solutions and name it. This becomes the framing for the feature brief.

---

### Alternative Approaches

**Default**: Generate exactly **two alternative approaches** — one per tier:

**Grounded (A)** — A different conceptual frame that is viable within the existing product constraints and PRD scope. A different organizing principle, mental model, or entry point — but shippable by the same team that would build the recommended direction.

**Ambitious (C)** — The JTBD is fixed. The shape of the solution is not. Every PRD implicitly assumes a form — a dedicated surface, a separate tool, a discrete entry point. Identify what shape this PRD takes for granted, then ask whether the JTBD can be satisfied without it. Alt C is the answer to that question.

**`--all-alts`**: Generate all four (A, B, C, D). Add Grounded B and Ambitious D when the full alternative space needs to be documented or the showcase is presentation-ready.

For the grounded alternative, ask: what if the organizing principle were different? What if tasks were grouped by time, risk tier, dependency order, or user role? What if the user's mental model of the work were the starting point?

For the ambitious alternative: name the shape the PRD assumes, then design the alternative that delivers the same JTBD without it. If Alt C could be described as a redesign of the recommended direction, it isn't done yet.

```
### Alternative Approach A: [Name]
**Tier**: Grounded
**Frame**: [One sentence — the organizing principle or mental model shift]
**Concept**: [2–3 sentences — what the solution actually is]
**How it satisfies the job stories**: [one line per job story — how each is addressed under this frame]
**Key difference from recommended**: [what changes fundamentally — not surface-level]
**Tradeoff**: [what this approach sacrifices or makes harder]
**Innovation rating**: [Incremental / Innovative / Transformative]

### Alternative Approach C: [Name]
**Tier**: Ambitious
**Frame**: [One sentence — which PRD constraint or assumption this challenges]
**Concept**: [2–3 sentences — what the solution actually is]
**How it satisfies the job stories**: [one line per job story — how each is addressed under this frame]
**Key difference from recommended**: [what changes fundamentally — not surface-level]
**Tradeoff**: [what this approach sacrifices or makes harder]
**Innovation rating**: [Incremental / Innovative / Transformative]

### Alternative Approach B: [Name]  ← only when --all-alts is active
**Tier**: Grounded
[same structure as A]

### Alternative Approach D: [Name]  ← only when --all-alts is active
**Tier**: Ambitious
[same structure as C — must challenge a different assumption than C]
```

Both alternatives must be genuinely distinct from each other and from the recommended direction. If you find yourself describing a UI variation rather than a frame shift, push further.

---

---

## With `--with-rigor`: Recommendation Defense

When `--with-rigor` is active, the solutions doc is not complete until a `## Recommendation Defense` section is written. This section must appear after Strategic Recommendation and before the document is handed to PDR-001. It is not optional — the pipeline does not proceed without it.

### What to write

```
## Recommendation Defense

### What this recommendation assumes
<!-- Enumerate at least 3 assumptions the recommended direction is betting on. -->
<!-- Cover: user behavior (how the target persona will actually act), -->
<!-- technical feasibility (what must be true about the platform), -->
<!-- and scope (what the PRD has ruled in that this depends on). -->
- [Assumption about user behavior]
- [Assumption about technical feasibility]
- [Assumption about PRD scope or constraints]

### Why not each alternative?
<!-- For each alternative, one clear statement grounded in the job stories. -->
<!-- Do not repeat the tradeoff from the alternative card — address whether -->
<!-- the recommendation serves the job stories better and why. -->
**vs. Alternative A ([name]):** [one sentence tied to the job stories]
**vs. Alternative B ([name]):** [one sentence tied to the job stories]
**vs. Alternative C ([name]):** [one sentence tied to the job stories — especially: why does the recommended direction serve users better than this ambitious reframe?]
**vs. Alternative D ([name]):** [one sentence tied to the job stories]

### Research grounding
<!-- Every major decision in the recommended direction must cite a specific synthesis finding. -->
<!-- No unsourced design decisions. If a decision cannot be grounded in research, state that explicitly. -->
- [Decision]: [specific finding from the synthesis doc — participant number, quote, or observed behavior]
- [Decision]: [specific finding from the synthesis doc]
```

### Behavioral rules for this section

- Assumptions must be specific — not "users will understand the UI" but "First-Time Operators will read the inline rationale before navigating away from Cluster Overview."
- The vs-alternative statements must address the job stories, not just restate tradeoffs. The question is: given these users and their goals, why does the recommended direction serve them better?
- Research grounding citations must be traceable to the synthesis doc. If a decision has no research basis, state it — "No direct research evidence; decision is based on PRD constraint [X]."
- Evals are a filter, not a gate. A well-defended recommendation with a known assumption is better than a hedged recommendation that avoids commitment.

---

## Behavioral Rules

- Never recommend Lens 1 (conventional) without first checking whether Lens 2 (Step Eliminator) changes the answer.
- Do not run the AI/ML lens unless `--with-ai-ml-lens` is active. Do not mention it or summarize it when skipped.
- Do not label something as AI/ML-enabled unless you can name specifically what the system observes, learns, or infers. "Uses AI to improve" is not a solution.
- Holistic check is mandatory when a surface map exists. A solution that is clean in isolation but breaks a handoff is not a good solution.
- The recommended direction must be defensible against the personas and CUJs in the strategy doc. If it serves the agent's preferred approach but not the actual users, reconsider.
- Do not generate solutions for problems not grounded in a job story. Stay tethered to evidence.

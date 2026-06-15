---
name: design-principles
description: Scores any design artifact against 6 design principles on a 0-1-2 scale. Requires observable evidence — does not infer.
---

# Design Principles

Score the design against all 6 principles. Every principle must be addressed — none may be skipped. Use the level descriptions to calibrate — they define what each score means concretely.

---

## Scale

| Score | Meaning |
|-------|---------|
| **0 - Missing** | The principle is entirely absent and unacceptably so. |
| **1 - Partial** | The principle is present in a minimal way. There is room for improvement. |
| **2 - Effective** | The principle is well-implemented and contributes positively to the user experience. |

---

## The 7 Principles

### 1. End to End — In and out of our products (E2E. In-N-Out.)

| Score | Description |
|-------|-------------|
| 0 - Missing | The solution does not instruct or assist the user on next steps if they are outside the scope of the solution. |
| 1 - Partial | The solution somewhat assists the user on next steps. The user will need to take additional unguided steps to complete their JTBD. |
| 2 - Effective | The solution provides a smooth handoff to the next step of the experience, inside or outside of our products. |

---

### 2. Unified and Consistent

| Score | Description |
|-------|-------------|
| 0 - Missing | Most important components of the experience are not from the design system(s) and/or do not follow conventional patterns. |
| 1 - Partial | Most important components and workflows adhere to known standards. Some elements may not be standard. |
| 2 - Effective | The full experience uses known patterns and components. Any custom components have been thoroughly vetted. |

---

### 3. Content is Clear and Technically Accurate

| Score | Description |
|-------|-------------|
| 0 - Missing | The content does not describe the purpose of the experience. CTAs are generic and non-descriptive. |
| 1 - Partial | The content or CTAs partially describe their intended message. |
| 2 - Effective | Content describes the workflow and CTAs adequately describe the outcomes. |

---

### 4. The Right Interface for the Right JTBD

| Score | Description |
|-------|-------------|
| 0 - Missing | The interface is a generic way to interact with the product. It is a reproduction of another interface and does not add substantial value. The experience does not fully leverage the interface (API/CLI/UI). |
| 1 - Partial | The interface is adequate for some JTBDs. The user will need help completing their JTBD. |
| 2 - Effective | The experience balances speed, control, and convenience for all given JTBDs and personas. |

---

### 5. We Are Trusted Partners — Guide and Recommend

> **Advisory only.** A low score here is a signal, not a gate — it should not block the work from proceeding.

| Score | Description |
|-------|-------------|
| 0 - Missing | The experience provides multiple options to accomplish a JTBD but does not give a recommendation on best practices. |
| 1 - Partial | The experience provides some guidance on best practices. The user might struggle to find the right options for their JTBD. |
| 2 - Effective | The experience takes into account a user's preferences and needs. It recommends an approved and efficient pattern and clearly articulates the value. |

---

### 6. Design for the Right Scale

| Score | Description |
|-------|-------------|
| 0 - Missing | The solution does not work for average use or edge cases. |
| 1 - Partial | The solution accommodates average use but not edge cases, or vice versa. |
| 2 - Effective | The design is flexible and can accommodate all common and edge cases. The solution is reasonably future-proofed. |

---

## Output Format

For each principle:

```
### [Principle Name]
**Score**: [0 / 1 / 2]
**Rationale**: [One line. Grounded in a specific observed UI element, interaction, state change, or flow.]
```

If the evidence needed to score a principle is not visible in the provided artifact, write:

```
### [Principle Name]
**Score**: Insufficient evidence
**Rationale**: [What would need to be visible to score this.]
```

All 6 principles must be addressed. No principle may be skipped or marked as not applicable.

---

## Output Format

Save to `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-DesignPrinciples.md`.

---

## Early Mode (`--with-rigor`, PDR-001)

When `--with-rigor` is active, design principles run at PDR-001 (Architecture) before the architecture pattern is committed — not after. The purpose is different: instead of scoring what was built, the agent uses the principles as a filter on what to build.

**How it works:**
1. At PDR-001, before choosing an architecture pattern, identify the candidate patterns being considered (typically 2–3 distinct approaches).
2. For each candidate, score it against all 6 principles using the same rubric — but based on what you anticipate the pattern will produce, not what exists yet. State your reasoning.
3. Choose the pattern that best satisfies the principles given the personas and constraints. A lower-scoring pattern may still be chosen if the tradeoff is explicitly stated.
4. Record the filter results in the `## Design Principles Filter` section of PDR-001 (see `templates/pdr.template.md`).

**What changes:**
- This is a design constraint, not an assessment. The output is a commit decision, not a report.
- Principle 5 (Trusted Partner) remains advisory — a low score does not block the commit.
- Low scores on other principles must be accompanied by a stated tradeoff, not corrected by inflating the score.
- Do not save a separate `-DesignPrinciples.md` file in early mode — the output lives in PDR-001.

**When both modes run** (`--with-rigor --with-evals`): principles run twice — early mode at PDR-001 to constrain the architecture, retrospective mode after the showcase to score the result. The retrospective score is a check on whether the design achieved what the early filter targeted.

---

## Behavioral Rules

- Score against the rubric only. Do not repeat observations already made in a Design Quality Assessment if running both together.
- Rationale must be grounded in something observable — not inferred behavior.
- Do not inflate scores to soften findings.
- Can run independently or alongside a Design Quality Assessment. If running both, run DQA first — but DQA is not required.

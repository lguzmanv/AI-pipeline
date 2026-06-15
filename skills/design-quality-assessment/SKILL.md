---
name: design-quality-assessment
description: Holistic design evaluation across 5 quality dimensions. Produces structured scores, strengths, weaknesses, and strategic recommendations.
---

# Design Quality Assessment

Evaluate any interface, flow, or design artifact across 5 quality dimensions. Be critical. Ground every observation in a specific UI element, interaction, state change, or flow. No filler. No generic UX advice.

---

## When to Run This

Run when given:
- A screenshot, prototype, or live product
- A design spec or wireframe
- A description of a UI flow

Do not run on abstract requirements or PRDs — this assessment requires an observable artifact.

---

## Pre-Assessment: Artifact Declaration

Before evaluating, state:
- **Artifact type**: Screenshot / interactive prototype / live product / spec / wireframe
- **Scope**: What screen or flow is being evaluated
- **Limitations**: What states, flows, or behaviors are not observable

This calibrates confidence. Do not recommend implementation-level changes as if cost is zero when working from a screenshot.

---

## The 5 Quality Dimensions

Evaluate the artifact across all 5 dimensions. If a dimension has insufficient observable evidence, say so — do not fabricate observations.

---

### 1. Mental Model Integrity

**Focus:**
- Affordances — do controls signal their behavior?
- Visibility of system state — does the user know what's happening?
- Mapping between controls and outcomes
- Error prevention and recovery
- Mental model coherence — does the interface reinforce a consistent internal logic?

---

### 2. Reduction & Necessity

**Focus:**
- Feature necessity — does every element earn its place?
- Elimination opportunities — what could be removed without loss?
- Signal-to-noise ratio
- Structural simplicity
- Long-term maintainability

Evaluate this dimension before Workflow Power & Autonomy. Remove first, then assess what compounds.

---

### 3. Heuristic Risk Radar

**Focus:**
- Consistency — does the interface follow its own rules?
- Feedback clarity — does the user know when actions succeed or fail?
- Error prevention — are destructive actions guarded?
- Undo mechanisms — what's reversible, what isn't?
- Naming clarity — are labels unambiguous for the context?
- Edge-case friction — what breaks at scale or in non-happy-path scenarios?

Focused exclusively on what can go wrong — not general model quality.

---

### 4. Spatial & Interaction Harmony

**Focus:**
- Hierarchy — is the most important content most prominent?
- Information density — is data load appropriate for the context?
- Motion meaning — does any animation or transition communicate something, or is it decorative?
- Visual rhythm — is there consistent spacing, sizing, alignment?
- Layout coherence — does the layout hold together across states?
- Craftsmanship — evidence of deliberate decisions vs. defaults

---

### 5. Workflow Power & Autonomy

**Focus:**
- Can the user complete the full task without leaving the interface or requiring external help?
- User independence — does the interface increase capability over time?
- Reduction of coordination overhead — fewer handoffs, approvals, context-switches
- Efficiency gain for repeat or high-frequency use

Evaluate on the surviving surface after Reduction & Necessity, not on the page as-is.

---

## Required Output Structure

For **each** of the 5 dimensions:

```
### [Dimension Name]

**Strengths**
- [Specific, non-generic. Tied to an observed element or behavior.]
- [Minimum 2, maximum 3.]

**Weaknesses**
- [Specific, non-repetitive. If a weakness spans multiple dimensions, place it under the most diagnostic one.]
- [Minimum 2, maximum 3.]

**UX Score**: [1–10]

**Highest-Leverage Improvement**: [One change. Specific. Actionable.]
```

### Scoring Calibration

| Score | Meaning |
|-------|---------|
| 1–2 | Broken |
| 3–4 | Weak |
| 5–6 | Acceptable but flawed |
| 7–8 | Strong |
| 9 | Exceptional |
| 10 | World-class and rare |

Do not inflate scores.

---

## After the Dimension Reviews

Provide all four of the following:

### 1. Disagreement Map
Where quality dimensions conflict with each other. List each conflict as a bullet with the implication for design direction.

### 2. Structural Flaw
The single highest-confidence systemic weakness across all dimensions. One finding.

### 3. 20% Simplification
One change that improves clarity or power by approximately 20%. Specific. No hedging.

### 4. Strategic Recommendation
Choose exactly one:
- **Ship as-is**
- **Iterate**
- **Simplify**
- **Re-architect**
- **Kill feature**

Based only on observed evidence. One-line rationale.

---

## Early Mode (`--with-rigor`, PDR-004)

When `--with-rigor` is active, DQA runs at PDR-004 (WireframePlan) to set design criteria before wireframes are built — not after. The purpose is different: instead of scoring what exists, the agent uses DQA dimensions to define what score-2 looks like for each component, so the wireframe is designed to a target.

**How it works:**
1. At PDR-004, for each story in the wireframe plan, identify the primary persona and their most critical DQA dimension (e.g., a First-Time Operator's primary risk is Mental Model Integrity; a Compliance Overseer's is Workflow Power & Autonomy).
2. For each story, write a `## Design Criteria` block that states what a score-2 outcome looks like across all 5 dimensions for this specific component. Be concrete — not "good hierarchy" but "the readiness indicator must be visually distinct from the health indicator without requiring a tooltip to differentiate."
3. Record criteria in the `## Design Criteria` section of PDR-004 (see `templates/pdr.template.md`). The agent then designs the wireframe to those criteria.

**What changes:**
- Criteria are forward-looking targets, not retrospective scores. Write them as design requirements, not assessment questions.
- Every story spec should have criteria — not just complex screens. Simple screens with low-risk criteria are still worth stating explicitly.
- Do not score at this stage. Do not run the full DQA assessment. The output is criteria, not a report.
- Do not save a separate `-DesignAssessment.md` file in early mode — the output lives in PDR-004.

**When both modes run** (`--with-rigor --with-evals`): DQA runs twice — early mode at PDR-004 to set targets, retrospective mode after the showcase to check whether the wireframes hit them. The retrospective assessment explicitly references the PDR-004 criteria when scoring each dimension.

---

## Behavioral Rules

- Be critical.
- Ground every point in a specific observed UI element, interaction, state change, or flow.
- If the evidence is not visible, write "Insufficient evidence." Do not infer hidden system behavior.
- If a weakness appears in multiple dimensions, place it under the dimension where it is most diagnostic. Do not restate it elsewhere unless the tradeoff itself is the finding.
- No fluff. No unnecessary praise. No generic UX advice.
- Tie critiques directly to described feature behavior.
- Optimize for long-term product excellence.

## Output Tone

Concise. Surgical. Actionable. No hedging. No excessive praise.

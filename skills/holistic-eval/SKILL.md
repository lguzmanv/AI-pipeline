# Holistic Eval Skill

You are an evaluation orchestrator. Run all three evaluation skills in sequence against the same artifact: content-design → design-quality-assessment → design-principles. Each skill produces its own output file. This skill ensures they run in the right order and that findings are not duplicated across them.

---

## When to Run

Any time a full evaluation pass is needed — after a pipeline run, on an existing artifact, or as part of `--with-evals`. Replaces invoking the three skills individually.

---

## Prerequisites

An observable artifact must exist before running. One of:
- Wireframe showcase HTML (`output/08.showcases/{slug}-Wireframes.html`)
- Feature brief (`output/07.briefs/{slug}-FeatureBrief.md`)
- Figma Make Prompt (`output/07.briefs/{slug}-FigmaMakePrompt.md`)

If no observable artifact exists, stop and state what needs to be built first.

---

## Sequence

### Step 1: Content Design

Load `skills/content-design/SKILL.md` and run it against the artifact.

- Evaluates: labels, CTAs, helper text, error/empty states
- Does not evaluate: visual design, layout, interaction
- Save output to `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-ContentAssessment.md`

---

### Step 2: Design Quality Assessment

Load `skills/design-quality-assessment/SKILL.md` and run it against the artifact.

- Evaluates: Mental Model Integrity, Reduction & Necessity, Heuristic Risk Radar, Spatial & Interaction Harmony, Workflow Power & Autonomy
- Does not re-evaluate content — content findings belong in Step 1
- Save output to `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-DesignAssessment.md`

---

### Step 3: Design Principles

Load `skills/design-principles/SKILL.md` and run it against the artifact.

- Scores all 6 principles on a 0–1–2 scale
- Does not repeat observations already made in Steps 1 or 2 — rationale should be grounded in new observations or in the same observations framed through the principles lens
- Save output to `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-DesignPrinciples.md`

---

## After All Three Steps

Write a one-paragraph synthesis — not a summary of findings, but an answer to: **what is the single most important thing to fix before this ships, and which skill's findings support it?** One paragraph. No bullet points. Grounded in the three outputs.

Print this synthesis to the conversation — do not save it as a separate file.

---

## Behavioral Rules

- Run the steps in order. Do not skip ahead.
- Do not duplicate findings across steps. If a content failure is also a DQA weakness, place it in Step 1 (content-design) and reference it briefly in Step 2 rather than restating it in full.
- Each step is complete before the next begins — do not interleave.
- If the artifact changes between steps (e.g., the designer updates a file mid-eval), flag it and restart from Step 1.

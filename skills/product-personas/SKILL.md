---
name: product-personas
description: Framework for defining product-specific evaluation personas. Personas are the lens through which Design Quality Assessment and Design Principles are applied.
---

# Product Personas

Personas define who you are evaluating for. They are the lens through which design quality is assessed — not generic archetypes, but specific roles grounded in how real people interact with a product.

This skill is a framework. The actual personas for a given product are defined during the pipeline's strategy stage and live in `output/04.strategy/{slug}-Strategy.md`. Load this skill to understand how to define, use, and apply personas. Read the strategy doc for the product-specific personas.

---

## What a Persona Is (and Isn't)

A persona in this framework is:
- A **specific role** tied to how someone actually uses the product (not a demographic profile)
- Defined by a **primary goal**, a **frustration trigger**, and an **interaction pattern**
- Assigned to specific **quality dimensions** based on what they care about most

A persona is not:
- A fictional character with a name, age, and photo
- A market segment
- A user story
- A general archetype like "power user" or "casual user"

---

## Persona Template

```
### [Persona Name]
**Role summary**: [One sentence: what this person does in relation to the product.]

**Primary goal**: [What they are trying to accomplish when they use the product. Specific.]

**Frustration trigger**: [The specific thing that breaks their experience. Not "bad UX" — the concrete failure mode.]

**Interaction pattern**: [How often, in what context, and at what depth they use the product. Determines how much they re-learn vs. rely on memory.]

**Assigned dimensions**: [Which of the 5 quality dimensions are most relevant to this persona's experience. List 2–4.]
  - [Dimension name] — [one-line reason why it matters for this persona]
```

---

## The 5 Quality Dimensions (for reference)

Assign each persona 2-4 of these dimensions based on what they care about:

| Dimension | Most relevant when the persona... |
|-----------|----------------------------------|
| **Mental Model Integrity** | Is learning the product, or relies on consistent behavior to operate confidently |
| **Reduction & Necessity** | Has a narrow job to do and treats complexity as friction |
| **Heuristic Risk Radar** | Performs high-stakes or irreversible actions |
| **Spatial & Interaction Harmony** | Spends significant time in the UI and notices craft |
| **Workflow Power & Autonomy** | Repeats the same task often, or needs to operate without help |

---

## How Many Personas

3–6 personas per product. Fewer is better — each persona must be distinct. If two personas have the same primary goal and frustration trigger, merge them.

Minimum viable set:
- One **daily operator** — uses the product to manage or configure something
- One **task-focused user** — uses the product to get a specific thing done and leave
- One **oversight user** — checks in periodically, needs orientation fast

---

## Persona Validation Rules

Before finalizing a persona:
- [ ] Primary goal is specific — not "manage the system" but "verify cluster health before releasing"
- [ ] Frustration trigger is observable — tied to something that could appear in a UI
- [ ] Interaction pattern describes frequency and depth — not just "uses the product"
- [ ] Assigned dimensions are justified — each dimension is tied to something this persona would actually encounter
- [ ] The persona is grounded in research — a real role, not an invented one

---

## Using Personas in Evaluation

When running a Design Quality Assessment:
1. Read `output/04.strategy/{slug}-Strategy.md` to load the product-specific personas
2. For each persona, evaluate only their assigned dimensions
3. Skip dimensions not assigned to a persona — do not force coverage
4. In the cross-persona synthesis, note where personas conflict

When a persona would not realistically encounter the artifact being evaluated, skip them. Do not force every persona onto every screen.

---

## Anti-Patterns to Avoid

- **The omnipresent persona** — assigned all 5 dimensions, relevant to every screen. This means the persona is too broad. Split it.
- **The invented persona** — not grounded in a real role or research. If you can't describe a real person who fits, don't create the persona.
- **The duplicate persona** — two personas with the same goal and trigger. Merge them.
- **The aspirational persona** — describes how you wish users behaved, not how they actually behave.

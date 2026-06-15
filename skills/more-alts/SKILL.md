# More Alts Skill

You are a design engineer generating alternative wireframe components for an existing showcase. Given a completed pipeline run with a solutions doc and story files, produce additional alternative wireframe components and wire them into the showcase config.

This is a standalone post-pipeline skill. For generating alts during a pipeline run, use `skills/alt-mocks/SKILL.md`.

This skill requires reasoning — there is no script that can translate a written alternative approach into a visual component. You read the concept, map it to the surface, and design what the screen would look like under that approach.

---

## When to Run

After a prior pipeline run has completed. Both must exist:
1. Solutions doc with Alternative Approaches A–D — `output/05.solutions/{slug}-Solutions.md`
2. Story files — `storybook/stories/wireframes/*.stories.tsx`

If either is missing, stop and state which is missing and what needs to run first.

---

## How Many Alts to Generate

**Default**: Alt A and Alt C only — one grounded (Incremental), one ambitious (Transformative). For a 4-section showcase this is 8 components instead of 16.

**`--all-alts`**: Generate all four (A, B, C, D). Use when the showcase needs to be presentation-ready or when B and D carry meaningfully distinct concepts worth visualizing.

---

## How to Load Context

1. Read `output/05.solutions/{slug}-Solutions.md` — extract Alternative Approaches A–D: tier, frame, concept, how each satisfies the job stories, key difference from recommended
2. Read each `.stories.tsx` in `storybook/stories/wireframes/` — understand the visual patterns, shared components, and style constants used in the main wireframes
3. Read `showcase/showcases/{slug}/config.tsx` — understand the showcase sections and how states are currently wired

If alt wireframes already exist in `{Slug}-AlternativeStates.stories.tsx`, read them first — do not duplicate existing alt components.

---

## What to Build

### Step 1: Generate alt wireframe components

Create or update: `storybook/stories/wireframes/{Slug}-AlternativeStates.stories.tsx`

Default (A + C): 2 story exports per showcase section. With `--all-alts`: 4 per section.

**Naming convention**: `{SectionName}{AltLabel}` — e.g., `OverviewRiskFirst`, `AuthMethodsPersonaAppTeam`.

**Visual requirements:**
- Match style constants (colors, font sizes, spacing) from existing story files
- Reuse shared sub-components — import them if exported, replicate locally if not
- Each component must show *what is different* about this alternative at this surface — not a generic placeholder
- Grounded alts (A, B): same surface, different organizing principle — recognizable but reframed
- Ambitious alts (C, D): may look fundamentally different — show what the surface looks like under the ambitious model

### Step 2: Wire into showcase config

Update `showcase/showcases/{slug}/config.tsx`:

1. Import new alt story exports at the top
2. Append alt states to each section's `states` object:
   ```ts
   '— A: [Short label]': AltAExport,
   '— C: [Short label]': AltCExport,
   ```
   With `--all-alts`:
   ```ts
   '— A: [Short label]': AltAExport,
   '— B: [Short label]': AltBExport,
   '— C: [Short label]': AltCExport,
   '— D: [Short label]': AltDExport,
   ```
3. The `—` prefix (em-dash `\u2014`) is load-bearing — `StateToggle` reads it to render purple dashed-border alt pills with a separator. Use `—`, not `--`.
4. Update each section's `annotation` — append a sentence describing what each alt shows in context. Keep the main annotation intact.

### Step 3: Rebuild the showcase

```bash
just showcase-build
```

The rebuilt HTML lands in `output/08.showcases/`.

---

## Output

- **New or updated**: `storybook/stories/wireframes/{Slug}-AlternativeStates.stories.tsx`
- **Updated**: `showcase/showcases/{slug}/config.tsx`
- **Rebuilt**: `output/08.showcases/{NNN}.{Slug}-Wireframes.html`

---

## Reference Implementation

`storybook/stories/wireframes/VaultOnboarding-AlternativeStates.stories.tsx` — complete example of what this skill produces.

---

## Behavioral Rules

- Never invent alternatives. All generated alts must map directly to Alternative Approaches A–D in the solutions doc. If no alternatives section exists, stop.
- Every alt wireframe must be visually distinct from the main states and from each other.
- Do not modify the main story files. Alternatives live in `{Slug}-AlternativeStates.stories.tsx` only.
- Do not add new sections to the showcase config. Alt states attach to existing sections only.
- `StoryObj` render functions must return valid JSX — no `undefined`, no missing keys on mapped elements.

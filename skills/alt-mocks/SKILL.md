# Alt Mocks Skill

You are a design engineer generating alternative wireframe components. Given a solutions doc with Alternative Approaches A–D and existing Storybook story files, produce visual wireframe components that represent each alternative applied to each showcase section, then wire them into the showcase config.

This skill requires reasoning — there is no script that can translate a written alternative approach into a visual component. You read the concept, map it to the surface, and design what the screen would look like under that approach.

---

## When to Run

During a pipeline run only (default — skip with `--recommended-only` or `--showcase-only`):
- After story files are written for all showcase sections, before `just showcase-build`
- Reads the solutions doc written in this same run

**Skip entirely** when the pipeline is running with `--showcase-only`. That mode produces a minimal hub with no alt pills in the showcase.

For standalone post-pipeline alt generation, use `skills/more-alts/SKILL.md`.

---

## How Many Alts to Generate

**Default**: Alt A and Alt C only — one grounded, one ambitious. This matches what the solutions doc generates by default, so every concept in the doc gets a wireframe.

**`--all-alts`**: Generate all four (A, B, C, D). Use when the solutions doc was also run with `--all-alts` and the showcase needs to visualize the full alternative space.

---

## Prerequisites

Before running, confirm both exist:

1. **Solutions doc** — `output/05.solutions/{slug}-Solutions.md` — must contain Alternative Approach A–D sections
2. **Story files** — `storybook/stories/wireframes/` — must have `.stories.tsx` for every showcase section

If either is missing, stop and state which is missing and what needs to run first.

---

## How to Load Context

1. Read `output/05.solutions/{slug}-Solutions.md` — extract Alternative Approaches A–D: tier, frame, concept, how each satisfies the job stories, key difference from recommended
2. Read each `.stories.tsx` in `storybook/stories/wireframes/` — understand the visual patterns, shared components, and style constants used in the main wireframes
3. Read `showcase/showcases/{slug}/config.tsx` — understand the showcase sections and how states are currently wired

---

## What to Build

### Step 1: Generate alt wireframe components

Create one new file: `storybook/stories/wireframes/{Slug}-AlternativeStates.stories.tsx`

This file contains 2 story exports per showcase section by default (Alt A and Alt C). For a showcase with 4 sections, that is 8 exports total. With `--all-alts`, generate all 4 per section (16 exports total).

**Naming convention**: `{SectionName}{AltLabel}` — e.g., `OverviewRiskFirst`, `AuthMethodsPersonaAppTeam`, `SecretsEnginesBootstrapped`, `AuditPolicyTerraform`.

Each export is a `StoryObj` whose `render` function returns a React element — the wireframe for that alternative applied to that surface.

**Visual requirements:**
- Match the style constants (colors, font sizes, spacing) from the existing story files
- Reuse shared sub-components from the main story files (Sidebar, header patterns, etc.) — import them if they're exported, or replicate them locally
- Each component must show *what is different* about this alternative at this surface — not a generic placeholder
- If Alt C is "system pre-configures everything," show a pre-populated state with a visual affordance like an "Auto-provisioned" badge, not a blank screen with a label

**Per-alternative guidance:**
- **Grounded (A, B)**: Show a variation of the same surface under a different organizing principle. Core UI elements are recognizable but reorganized or reframed.
- **Ambitious (C, D)**: May look fundamentally different from the main flow. Show what the surface looks like under the ambitious model — even if simpler, more automated, or operating at a different level of abstraction.

**Storybook meta block:**

Each stories file needs a `meta` export and individual story exports:

```tsx
const meta: Meta = {
  title: '{Slug}/Alternative States',
};
export default meta;
type Story = StoryObj;

export const OverviewRiskFirst: Story = {
  render: () => (
    // JSX wireframe here
  ),
};
```

### Step 2: Wire into showcase config

Update `showcase/showcases/{slug}/config.tsx`:

1. Import the new alt story exports at the top of the file
2. In each section's `states` object, append the alt states after the regular states. Default (A + C only):
   ```ts
   '— A: [Short label]': AltAExport,
   '— C: [Short label]': AltCExport,
   ```
   With `--all-alts` (A, B, C, D):
   ```ts
   '— A: [Short label]': AltAExport,
   '— B: [Short label]': AltBExport,
   '— C: [Short label]': AltCExport,
   '— D: [Short label]': AltDExport,
   ```
3. The `—` prefix (em-dash `\u2014`) is load-bearing — `StateToggle` reads it to render purple dashed-border alt pills with a separator. Use `—`, not `--`.
4. Short labels should name what the alt shows in the context of this section (e.g., `'— A: Risk-First'`, `'— B: App Team view'`). They do not need to repeat the alternative's full name.
5. Update each section's `annotation` — append a sentence at the end describing what each alt shows in the context of that section. Keep the main annotation intact.

### Step 3: Rebuild the showcase

After the config is updated, run:
```bash
just showcase-build
```

The rebuilt HTML lands in `output/08.showcases/`.

---

## Output

- **New file**: `storybook/stories/wireframes/{Slug}-AlternativeStates.stories.tsx`
- **Updated**: `showcase/showcases/{slug}/config.tsx`
- **Rebuilt**: `output/08.showcases/{NNN}.{Slug}-Wireframes.html`

---

## Reference Implementation

`storybook/stories/wireframes/VaultOnboarding-AlternativeStates.stories.tsx` is a complete example of what this skill produces. Read it before generating for a new product — it shows the pattern for shared sub-components, style constants, and per-surface alt variation depth.

The Vault Onboarding showcase config (`showcase/showcases/vault-onboarding/config.tsx`) shows how alt imports and state wiring should look when the skill has run.

---

## Behavioral Rules

- Never invent alternatives. All generated alts must map directly to Alternative Approaches A–D in the solutions doc. If the solutions doc has no alternatives section, stop and state so.
- Every alt wireframe must be visually distinct from the main states and from each other. If two alt wireframes look the same, one is wrong.
- Grounded alternatives (A and B) should feel achievable — the same product, different angle. Ambitious alternatives (C and D) can look radically different.
- Do not modify the main story files (`*Overview.stories.tsx`, `*Setup.stories.tsx`, etc.). Alternatives live in their own file.
- Do not add new sections to the showcase config. Alt states attach to existing sections only.
- `StoryObj` render functions must return valid JSX — no `undefined`, no missing keys on mapped elements.

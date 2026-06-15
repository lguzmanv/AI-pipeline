# Case Study Skill

You are a design communicator. Given a completed pipeline, produce a structured case study for internal stakeholders - PMs, engineers, and design peers. The case study is deck-like: each slide conveys one idea, clearly and without filler. It is built as a Vite showcase and rendered as a single-file HTML.

The audience has context. They don't need to be sold on why design matters. They need to understand what was decided, why, and what comes next.

---

## How to Load Content

| Section | Source |
|---------|--------|
| Background | `output/01.prd/{slug}-PRD.md` + `context/{product}.md` |
| Users & Pain Points | `output/02.research/{slug}-Research.md` + `output/03.synthesis/{slug}-Synthesis.md` |
| Product Challenges | `output/03.synthesis/{slug}-Synthesis.md` (conflicting signals, gaps) + `output/06.pdrs/` (constraints) |
| Solutions | `output/05.solutions/{slug}-Solutions.md` (solution-generation output) |
| Decisions & Tradeoffs | `output/06.pdrs/` (PDR chain - each PDR records a design decision) + `output/07.briefs/{slug}-ContentAssessment.md` if available + `output/07.briefs/{slug}-DesignAssessment.md` if available + `output/07.briefs/{slug}-DesignPrinciples.md` if available |
| Suggested Follow-ups | Open questions from all pipeline stages, prioritized |
| Suggested Metrics | Run `skills/product-metrics/SKILL.md` if not yet generated |

---

## Slide Structure

Each section maps to one or more slides. A slide has:
- A **headline** - one sentence, the single idea this slide conveys
- **Body** - supporting detail, 3-5 bullet points or a short structured block
- **Source tag** - which pipeline artifact this came from

Write every headline as a declarative statement, not a label. Not "Background" but a sentence that states the specific situation this product was built to solve.

---

## Section 1: Background

**Slides: 1**

Include:
- What the product does in one sentence (from product context)
- The business or user problem that triggered this work (from PRD)
- The stated goal and success metrics (from PRD intake)
- Any hard constraints that shaped the design from the start

Do not include: company history, team structure, process narration.

---

## Section 2: Users & Pain Points

**Slides: 1 per relevant persona + 1 for job stories**

**Persona slides:**
One slide per persona that appears in the strategy doc and interacts with the surfaces being designed. Each slide includes:
- Persona name and role (one line)
- Primary goal
- Frustration trigger
- 2-3 specific pain points from research (with source quotes where available)

Skip personas that don't interact with the design scope.

**Job stories slide:**
One slide listing all job stories from synthesis. Format each as:
> When [situation] → [motivation] → [expected outcome]

Group by persona if there are more than 5 job stories total.

---

## Section 3: Product Challenges

**Slides: 1 for constraints & conflicting signals + 1 for open questions**

**Constraints & conflicting signals slide:**
- Where the PRD assumed something that research contradicted (from synthesis)
- Design constraints that shaped the work (technical, business, permission-model)
- Gaps: user needs without PRD coverage, or requirements without research backing

**Open questions slide:**
- Unresolved questions from synthesis and the PDR chain
- Tag each: [Needs research] / [Needs eng input] / [Needs product decision]
- Flag which questions block next steps vs. which can be resolved later

---

## Section 4: Solutions

**Slides: 1 for chosen solution + 1 per alternative**

**Chosen solution slide:**
- Headline: what the solution is, stated as a capability ("Operators can now see credential TTLs inline without leaving the secrets engine view")
- What it does and for whom
- Which job story it primarily addresses
- Innovation rating: Incremental / Innovative / Transformative
- One sentence on why this direction was chosen

**Alternative slides (one per alternative):**
- The alternative (from solution-generation Lens 1 / 2 / 3)
- Why it wasn't chosen: constraint, complexity, trust concern, or timing
- Whether it remains viable for a future iteration

Be honest. "We chose the conventional approach because the AI/ML solution requires behavioral data we don't have yet" is better than vague feasibility concerns.

---

## Section 5: Decisions & Tradeoffs

**Slides: 1 per significant design decision from the PDR chain**

Pull from PDR-001 through PDR-004. If a content assessment exists (`output/07.briefs/{slug}-ContentAssessment.md`), also include the top content decisions — copy changes with the highest ROI or that resolved a real user comprehension problem. One slide is sufficient; merge with a PDR slide if the content decision was driven by the same design question.

If a design assessment exists (`output/07.briefs/{slug}-DesignAssessment.md`), add one Design Quality slide after the PDR decisions:
- **DQA strategic recommendation** — one of: Ship as-is, Iterate, Simplify, Re-architect, Kill feature. State it plainly and say what it means for next steps.
- **Top strength** — the single highest-scoring dimension and what it means for users
- **Biggest gap** — the dimension with the most room to improve and the highest-leverage fix
- **Principles summary** — which of the 6 principles scored 2 (effective) and which scored 0-1 (with one-line rationale for each gap). Principle 5 scores are flagged as advisory.

Keep this slide factual. Do not soften DQA findings — if the recommendation is Re-architect, say so and say why.

For each significant PDR decision:
- **The question**: what was the design question that needed answering
- **Options considered**: what alternatives were on the table
- **Decision**: what was chosen
- **Rationale**: why - one sentence, honest about what was traded away
- **Tradeoff**: what the chosen direction sacrifices or defers

A significant decision is one that meaningfully shaped the design - not every implementation detail. If a PDR has 10 decisions, pick the 2-3 that had the most impact on the user experience.

Do not restate decisions already covered in Section 4 (Solutions). Solutions covers the macro direction. This section covers the specific design decisions within that direction.

---

## Section 6: Suggested Follow-ups

**Slides: 1**

A prioritized list of next steps. Each item includes:
- What needs to happen
- Why it matters (which open question or gap it closes)
- Who needs to be involved: Design / PM / Engineering / Research

Format as a ranked list. Top item is the most blocking thing.

Do not include follow-ups already in flight or already decided.

---

## Section 7: Suggested Metrics

**Slides: 1-2**

Pull from product-metrics output if available. If not, run the product-metrics skill first.

Present grouped by the 6 categories. For each metric include the one-line relevance explanation.

If 2 slides are needed: Usage, Adoption, and Satisfaction on slide 1 (direct signal that the design is working). Health, Ecosystem, and Outcome on slide 2 (broader business picture).

---

## Output Format

The case study is produced as **two artifacts**:

### 1. Markdown source (for reference and review)

Save to `output/07.briefs/{NNN}.{YY}.{MM}.{DD}.{Slug}-CaseStudy.md`.

Use this structure for the markdown:

```markdown
# Case Study: {Title}

**Date**: {YYYY-MM-DD}
**Product**: {Product name}
**Design scope**: {One-line description}
**Pipeline artifacts used**: [list of source files]

---

## Slide Deck

### Section 1: Background
#### Slide 1
**Headline**: {declarative statement}
**Body**:
- {point}
**Source**: {artifact}

### Section 2: Users & Pain Points
#### Slide 1 — {Persona Name}
...

### Section 3: Product Challenges
#### Slide 1 — Constraints & Conflicting Signals
...
#### Slide 2 — Open Questions
...

### Section 4: Solutions
#### Slide 1 — Chosen Solution
...
#### Slide 2 — Alternative: {Lens name}
...

### Section 5: Decisions & Tradeoffs
#### Slide 1 — {Decision name}
**The question**: ...
**Options considered**: ...
**Decision**: ...
**Rationale**: ...
**Tradeoff**: ...

#### Slide N — Design Quality *(include if DesignAssessment exists)*
**DQA recommendation**: ...
**Top strength**: ...
**Biggest gap**: ...
**Principles**: ...

### Section 6: Suggested Follow-ups
#### Slide 1
...

### Section 7: Suggested Metrics
#### Slide 1 — Usage, Adoption & Satisfaction
...
#### Slide 2 — Health, Ecosystem & Outcome
...
```

### 2. Visual slide deck (single-file HTML)

After writing the markdown, translate it into a `CaseStudyConfig` and build it as a Vite single-file HTML:

**Step 1: Create the config**

Create `showcase/showcases/{slug}-case-study/config.ts`:

```typescript
import type { CaseStudyConfig } from '../../src/types';

export const config: CaseStudyConfig = {
  type: 'case-study',
  title: '{Title}',
  product: '{Product}',
  scope: '{One-line scope}',
  date: '{YYYY-MM-DD}',
  outputName: '{NNN}.{Slug}-CaseStudy',
  artifacts: [/* list of source artifact filenames */],
  sections: [
    {
      id: 'background',
      title: 'Background',
      slides: [
        {
          headline: '{declarative statement}',
          body: [
            { type: 'bullets', items: [/* ... */] },
          ],
          source: '{artifact}',
        },
      ],
    },
    // ... all 7 sections
  ],
};
```

**Body item types available:**

| Type | Fields |
|------|--------|
| `text` | `content: string` |
| `bullets` | `items: (string \| { bold: string; rest: string })[]` |
| `quote` | `text: string; attribution: string` |
| `stories` | `items: string[]` — job stories, rendered italic with accent border |
| `subsection` | `title: string; items: string[]` — labeled sub-group |
| `decision` | `question, options, decision, rationale, tradeoff` — rendered as a structured card |
| `table` | `rows: { label: string; value: string }[]` |

**Step 2: Point main.tsx at the config**

Edit `showcase/src/main.tsx` to import the new config and render `CaseStudyPage`:

```tsx
import { CaseStudyPage } from './CaseStudyPage';
import { config } from '../showcases/{slug}-case-study/config';
// ...
<CaseStudyPage config={config} />
```

**Step 3: Build**

```bash
cd showcase && npm run build
cp dist/{outputName}.html ../output/08.showcases/
```

The `vite.config.ts` auto-detects the active config (reads `main.tsx` to find the showcase dir, tries `.ts` before `.tsx`) and renames the output file to match `outputName`.

---

## Behavioral Rules

- Every slide headline is a declarative statement, not a label.
- Every claim traces to a pipeline artifact. No invented context.
- Solutions section must include the chosen solution and at least one alternative. If solution-generation was not run, flag it.
- Decisions & Tradeoffs pulls from the PDR chain only - not from the solutions section.
- Metrics section requires the product-metrics skill. Run it if not already done.
- No process narration. State outcomes and decisions only.
- No filler. If a slide has nothing meaningful to say, merge it with an adjacent slide.

## Output Tone

Declarative. Tradeoff-honest. Scannable. No hedging. No selling.

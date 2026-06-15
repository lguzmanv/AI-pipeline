# {NNN}.{YY}.{MM}.{DD}.{Slug}-Synthesis

**Date**: {YYYY-MM-DD}
**Author**: {AUTHOR}
**Status**: Draft | Active | Superseded by {NNN}
**Grounded in**:
- PRD: [{NNN}.{Slug}-PRD](../01.prd/{filename})
- Research: [{NNN}.{Slug}-Research](../02.research/{filename})

---

## What This Doc Is
<!-- One paragraph: what this synthesis covers and what it enables. -->

---

## Validated Requirements
<!-- PRD requirements that research confirms users need. -->
<!-- Format: requirement | evidence (quote or finding reference) -->

| Requirement | Evidence |
|-------------|----------|
| {Requirement from PRD} | {Quote or finding ID from research} |

---

## Conflicting Signals
<!-- Where the PRD assumes something that research contradicts, or vice versa. -->
<!-- Name both sides. Don't resolve the conflict here - surface it. -->

| PRD Assumes | Research Shows | Implication |
|-------------|----------------|-------------|
| {assumption} | {contradicting finding} | {what this means for design} |

---

## Gaps
<!-- Things the PRD requires that research doesn't address, or research surfaces that the PRD doesn't mention. -->

### PRD Requirements Without Research Backing
<!-- Requirements that haven't been validated with users. -->
- {Requirement} -- needs: {what research would validate this}

### Research Findings Without PRD Coverage
<!-- User needs surfaced in research that the PRD doesn't address. -->
- {Finding} -- consider: {whether to add to scope}

---

## Job Stories
<!-- Specific situations extracted from research that trigger a user need. -->
<!-- These are not invented - they come from real moments participants described. -->
<!-- Format: When [precise situation], I want to [motivation], so I can [expected outcome] -->
<!-- One job story per distinct triggering situation. Multiple job stories can map to the same JTBD. -->
<!-- Each story must trace to a research finding or quote. -->
<!-- If no research has been loaded or no situational triggers appear in the findings, write: -->
<!-- "No job stories written - insufficient research evidence. Needs: [what kind of research would surface them]" -->

| Job Story | Source |
|-----------|--------|
| When {precise situation}, I want to {motivation}, so I can {expected outcome} | {Research finding or quote reference} |

---

## Design Opportunities
<!-- Specific opportunities that emerge from the cross-reference. Grounded, not speculative. -->
<!-- Each opportunity links to at least one validated requirement and one research finding. -->

### {Opportunity Name}
**Grounded in**: {PRD requirement ref} + {Research finding ref}
**Description**: {What the opportunity is}
**Why now**: {Why this matters given what we learned}

---

## Recommended Scope
<!-- Based on this synthesis, what should the design effort prioritize? -->
<!-- This feeds directly into the Strategy doc's In Scope / Out of Scope sections. -->

### Prioritize
-

### Defer
-

### Investigate Further
-

---

## Open Questions
<!-- Questions this synthesis raises that need answers before strategy can be finalized. -->
- {Question} -- {who can answer}

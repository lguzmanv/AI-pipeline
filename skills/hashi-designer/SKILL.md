# hashi-designer

Two capabilities: OOUX analysis and UXDR documentation.

---

## OOUX (Object-Oriented UX)

Load when analyzing information architecture or designing around system objects. Run before or alongside journey mapping when the IA is unclear or the product has complex object relationships. Surfaces structural problems that user flows alone won't catch.

Run the ORCA process:

1. **Objects** - What things do users interact with? Nouns, not verbs. Each object has its own identity, can have multiple instances, and users take actions on it.
2. **Relationships** - How do objects relate? Map cardinality (1:1, 1:N, M:N) and type (nested vs. referenced). Nested means the child exists only within the parent. Referenced means the child exists independently.
3. **CTAs** - What actions can users take on each object? Categorize as Primary (key actions), Secondary (supporting), Management (lifecycle), or Relationship (navigating to related objects).
4. **Attributes** - What properties describe each object? Prioritize as Core (always displayed), Extended (detail views), or Metadata (admin/system info).

Full methodology and templates: `resources/ooux-methodology.md`

**Output**: Object map per core object, relationship mapping, CTA inventory. Save to `output/04.strategy/{slug}-OOUX.md` or inline in the relevant strategy doc.

---

## UXDR (UX Decision Record)

Use when documenting a design decision where the rationale or alternatives need to survive a handoff. Lighter than a PDR - use for in-flight decisions that don't warrant a full design record.

```markdown
# UXDR-[number]: [Title]

**Date**: YYYY-MM-DD
**Status**: Proposed | Accepted | Superseded

## Context
What situation required a decision?

## Decision
What was decided?

## Consequences
- (+) Benefits
- (-) Trade-offs
```

Save alongside the artifact the decision applies to, or in `output/06.pdrs/` with PDRs.

---

## UI Capture Output Format

When capturing live UI as LLM-readable documentation, follow the format in `resources/ui-capture-spec.md`: ASCII layout, zones table, clickable elements map.

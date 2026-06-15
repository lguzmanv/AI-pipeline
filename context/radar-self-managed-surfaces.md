# Vault Radar Self-Managed — Surface Map

**Created**: 2026-04-20
**Source**: Inferred from `context/radar_context.md` (design brief). No live UI or Figma reference available.
**Status**: Thin surface map with stated assumptions. Validate against the actual Radar UI before production design work.

---

## Assumptions

All surfaces below are inferred from CUJs, JTBDs, and the business brief. None have been verified against a shipping UI or engineering spec.

1. Radar self-managed is a web-based single-page application. There is no separate mobile surface.
2. Sources (data connections) are named entities with their own configuration, credentials, and scan settings. They are managed as a list, not inline.
3. Findings are surfaced as "events" — an event may consolidate multiple instances of the same secret value (1 secret found 20 times = 1 event). This grouping behavior is marked TBD in the brief.
4. Playbooks are global configuration objects that can be attached to sources or secret types. They are not per-finding actions.
5. The CISO-facing view is a read-only reporting surface — not a separate product or separate auth tier in v1.
6. Self-managed deployment is handled outside the UI (Terraform/Helm). The UI begins at first login post-deployment.
7. Developer remediation integrations (IDE, CLI, Git, Slack) are backend/API concerns. Their configuration may surface in Radar UI as webhook or integration settings, but the developer-facing surfaces are out of scope for this run.
8. Secret manager correlation (Vault Self-Managed) is a one-time setup step during onboarding, not a continuous configuration task.
9. Scan scheduling is per-source (each connected source has its own reconciliation interval). The CUJ implies a 30-minute default for reconciliation scans.
10. Compliance reporting is generated on-demand (not auto-generated on a schedule), and exported to PDF.

---

## Surfaces

### 1. First-Run / Onboarding

**Surface**: Onboarding checklist shown to a SecOps admin on first login post-deployment.

**Purpose**: Helps the admin understand what Radar does and reach a working state. Tracks completion of setup steps.

**Key content**:
- What Radar does (brief explainer)
- Checklist: Connect first source → Configure first scan → Set up secret manager correlation → Configure triage priorities → Create first playbook
- Progress indicators per step
- "Get unstuck" help triggers per step

**Adjacent surfaces**:
- Source Connection (checklist item 1 leads here)
- Secret Manager Correlation (checklist item 3 leads here)
- Settings / Priority Configuration (checklist item 4 leads here)
- Playbooks (checklist item 5 leads here)

**Assumptions**:
- Checklist is dismissable after all steps complete
- Checklist may persist as a sidebar element after completion for reference

---

### 2. Sources

**Surface**: List of connected data sources; CRUD for source connections.

**Purpose**: The admin connects and manages sources (GitHub, Git servers, chat tools, databases, cloud resources). Each source has credentials, scan configuration, and scan history.

**Key content**:
- Source list (name, type, last scan, health status)
- Add source flow: select type → provide auth → determine scope (org vs. server, hierarchy, tags) → determine scan type (reconciliation interval, commit scan)
- Source detail: connection status, credential info, scan schedule, last scan outcomes
- Edit / delete source

**Data objects**:
- `Source { id, name, type, authMethod, scanConfig, lastScanAt, status }`
- `ScanConfig { reconciliationIntervalMinutes: 30, commitScan: boolean, scope: ScopeDefinition }`

**Adjacent surfaces**:
- Scan Management (scan outcomes link here)
- Onboarding Checklist (step 1 completion)

**Assumptions**:
- Source types: GitHub (org, tags), Generic Git server (org vs. server hierarchy), Chat server, Database, Cloud resource
- Auth is credential-based (API tokens, OAuth, SSH keys depending on source type)
- Scope selection may require a "what can we see" step (show available resources before committing to scan scope)

---

### 3. Scan Management / Operational Health

**Surface**: Single configuration and health page for all scan and index activity.

**Purpose**: SecOps admin monitors scan coverage, reviews outcomes, reruns scans, and confirms scheduled intervals.

**Key content**:
- Scan queue (pending scans)
- Scan outcomes list (per-source: new events created, resolution outcomes TBD)
- Resource coverage count (total resources being scanned / total visible)
- Scheduled interval list (per-source reconciliation schedule)
- Rerun scan trigger
- Index queue and outcomes (success/failure per source)
- Ignore rules summary (count, quick link to edit)
- Severity overrides summary
- Custom expressions summary
- Priority preferences (TBD)

**Adjacent surfaces**:
- Sources (each scan entry links back to its source)
- Settings / Configuration (ignore rules, severity overrides, custom expressions are managed here)

**Assumptions**:
- "Reconciliation scan is scheduled every 30 minutes for monitored resources" (from CUJ 2.2.1)
- Scan outcomes show new events created; resolved event count is currently not straightforward (noted in brief as TBD)
- Index queue is separate from scan queue — indexing is not scanning

---

### 4. Risk Triage Workspace (Events)

**Surface**: The primary operational surface for SecOps — the event list and individual event detail.

**Purpose**: SecOps triages findings, identifies what to act on first, and tracks remediation progress.

**Key content**:
- Overall risk score (top of workspace)
- Prioritized event list with recommended actions
- Per-event: activeness (active/unknown/inactive), secret type, source, visibility (private/public), date found, blast radius (count), correlation status (matched to secret manager or not)
- Filter / sort / group controls (by metadata, risk factor, source, status)
- Individual event detail: full event data, remediation progress over time, status (open/in-progress/resolved)

**Risk factors surfaced per event**:
- Activeness (active = highest risk)
- Visibility (public exposure > private)
- Age of secret (date of commit)
- Duplication / blast radius (times found)
- Correlation with Vault (correlated vs. uncorrelated)

**Adjacent surfaces**:
- Sources (event traces to its source)
- Playbooks (playbook actions appear as remediation options on events)
- Risk Posture Overview (summary stats link here)

**Assumptions**:
- Events may be groups of individual findings (1 secret value found 20 times = 1 event) — grouping behavior TBD
- Remediation does not require the SecOps admin to take direct action on each finding; Radar routes remediation to the developer/owner via playbook or integration
- Individual event status is tracked over time; SecOps can see progress without owning the fix

---

### 5. Secret Manager Correlation

**Surface**: One-time setup flow for connecting Vault Self-Managed as the correlation source.

**Purpose**: Links Radar findings to actual secrets in Vault, enabling "is this secret still active?" correlation.

**Key content**:
- Select secret manager type (MVP: Vault Self-Managed)
- Provide credentials at required access level
- Select namespaces to index
- Correlation status (connected / indexing / error)
- Last index timestamp

**Adjacent surfaces**:
- Onboarding Checklist (step 3)
- Scan Management (index queue appears here once connected)
- Risk Triage Workspace (correlation status per event updates after indexing)

**Assumptions**:
- Access level of credentials determines depth of correlation (partial access = partial correlation)
- Partial correlation should be surfaced visibly — events without correlation are marked "uncorrelated," not silently treated as inactive

---

### 6. Triage Priority Configuration

**Surface**: Settings section for configuring how Radar ranks findings.

**Purpose**: SecOps admin customizes which resources and secret types are treated as high priority, and sets organization-specific rules.

**Key content**:
- High-priority resources selector (Radar suggests; admin confirms or overrides)
- High-priority secret types selector
- Ignore rules (global): define patterns that suppress events
- Severity overrides (global): reclassify severity of specific findings
- Custom expressions (global): regex or DSL for custom detection rules
- Playbook attachment per data source

**Adjacent surfaces**:
- Scan Management (rules appear in summary here)
- Onboarding Checklist (step 4)

**Assumptions**:
- Ignore rules, severity overrides, and custom expressions are global (apply across all sources)
- Per-source playbook configuration is separate from global rules

---

### 7. Playbooks

**Surface**: Playbook library and editor.

**Purpose**: SecOps defines automated response behaviors — what Radar does when it finds a secret matching a scope.

**Key content**:
- Playbook library: list of out-of-box recommended playbooks + custom playbooks
- Playbook detail: name, scope, actions (ordered list), priority
- Action types: fire a webhook (outgoing integration), set remediation guidance link, set Vault location for rotation, create automatic import workflow, set ownership rule
- Playbook priority ordering (which playbook takes precedence when multiple match)

**Adjacent surfaces**:
- Onboarding Checklist (step 5)
- Triage Priority Configuration (playbook attachment per source)

**Assumptions**:
- Playbooks are triggered when a new event matches the playbook's scope
- Multiple playbooks can match the same event; priority ordering determines which fires first
- Out-of-box playbooks are pre-configured templates that the admin configures (not blank slates)

---

### 8. Compliance Reporting

**Surface**: On-demand report builder and export surface.

**Purpose**: SecOps generates compliance evidence for CISO and auditors; CISO views risk posture trends.

**Key content**:
- Report configuration: select framework (SOC2, PCI DSS, GDPR, NIST SSDF, ISO 27001, HIPAA)
- Coverage section: resources monitored, last reconciliation scan timestamp, reconciliation schedule confirmation
- Secrets status section: total active, inactive, revoked; revocation time tracking
- Active secrets question: have all active secrets found by Radar been revoked? How long did revocation take?
- Risk trend section (CISO view): risk score over time, unresolved events trend, secrets introduced in last 30 days, MTTR changes
- PDF export

**Adjacent surfaces**:
- Risk Triage Workspace (event data feeds the report)
- Scan Management (scan coverage data feeds the report)

**Assumptions**:
- Reports are generated from current Radar data, not cached snapshots
- PDF export is the only export format in v1
- Compliance report is the same surface for both SecOps (generating) and CISO (viewing) — CISO gets a read-only share or export

---

### 9. Dashboard / Home

**Surface**: Landing surface after onboarding is complete.

**Purpose**: SecOps overview — risk score, coverage, events requiring attention, recent scan activity.

**Key content**:
- Overall risk score (with trend indicator)
- Total unresolved events (active / unknown / inactive breakdown)
- Resource coverage: % monitored vs. total visible
- Recent scan activity (last 24h outcomes)
- Quick-access to high-priority events requiring attention

**Adjacent surfaces**:
- Risk Triage Workspace (primary action from dashboard)
- Scan Management (recent activity links here)
- Compliance Reporting (risk score trend detail)

**Assumptions**:
- Dashboard replaces the onboarding checklist once onboarding is complete (or co-exists if onboarding is incomplete)
- Dashboard is the default landing surface post-onboarding

---

## Out of Scope for This Surface Map

- Developer-facing surfaces (IDE plugin, CLI, Git integration, Slack bot)
- Deployment/infrastructure configuration (Terraform/Helm setup)
- Vault Next UI (adjacent product — Radar is separate)
- Control Plane UI (adjacent product)
- Admin / user management (roles, access control within Radar)
- Billing / licensing surfaces

---

## Adjacent Products

| Product | Connection to Radar |
|---------|-------------------|
| Vault Next | Operators work here; Radar is deployed alongside; secret manager correlation points here |
| Vault Control Plane | Broader deployment management; Radar self-managed plugs into this ecosystem |
| Developer IDE / CLI | Receives remediation tasks from Radar via playbook integrations; developer never enters Radar GUI |
| Webhook endpoints | Playbook outgoing integrations target these |

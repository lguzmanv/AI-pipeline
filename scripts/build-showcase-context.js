#!/usr/bin/env node
/**
 * build-showcase-context.js
 * Generates a preamble.gen.ts for a showcase config from upstream pipeline artifacts.
 *
 * Usage: node scripts/build-showcase-context.js --slug VaultNotifications
 *
 * Reads (all optional — missing artifacts skip gracefully):
 *   output/PROCESS ARTIFACTS/03.synthesis/*{slug}-Synthesis.md  → job stories
 *   output/PROCESS ARTIFACTS/07.briefs/*{slug}-Metrics.md        → key numbers
 *   output/PROCESS ARTIFACTS/07.briefs/*{slug}-DesignPrinciples.md → principles
 *   output/PROCESS ARTIFACTS/04.strategy/*{slug}-JourneyMap.md  → timeline
 *   output/PROCESS ARTIFACTS/06.pdrs/*{slug}*.md                 → PDR stage cards
 *
 * Writes:
 *   showcase/showcases/{slug-kebab}/preamble.gen.ts
 */

'use strict';

const fs   = require('fs');
const path = require('path');

// ── Args ────────────────────────────────────────────────────────────────────

const slugIdx = process.argv.indexOf('--slug');
if (slugIdx === -1 || !process.argv[slugIdx + 1]) {
  console.error('Usage: node scripts/build-showcase-context.js --slug <Slug>');
  process.exit(1);
}
const SLUG = process.argv[slugIdx + 1];

function toKebab(s) {
  return s.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}

const ROOT         = path.join(__dirname, '..');
const ARTIFACTS    = path.join(ROOT, 'output/PROCESS ARTIFACTS');
const SHOWCASE_DIR = path.join(ROOT, 'showcase/showcases', toKebab(SLUG));
const OUT_FILE     = path.join(SHOWCASE_DIR, 'preamble.gen.ts');

if (!fs.existsSync(SHOWCASE_DIR)) {
  console.error(`Showcase dir not found: ${SHOWCASE_DIR}`);
  process.exit(1);
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function findFile(dir, suffix) {
  if (!fs.existsSync(dir)) return null;
  const f = fs.readdirSync(dir).find(n => n.includes(SLUG) && n.endsWith(suffix));
  return f ? path.join(dir, f) : null;
}

function readFile(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf8');
}

// ── Parsers ──────────────────────────────────────────────────────────────────

function parseJobStories(src) {
  if (!src) return [];
  const stories = [];
  const sections = src.split(/\n(?=## )/);
  for (const section of sections) {
    // Format 1: individual ## Job Story N sections with blockquotes
    const m = section.match(/^## Job Story (\d+)\n> ([^\n]+)/);
    if (m) {
      const personasM = section.match(/\*\*Personas affected\*\*: ([^\n]+)/);
      const cujM      = section.match(/\*\*CUJ it feeds\*\*: ([^\n]+)/);
      stories.push({
        num:      m[1],
        quote:    m[2].trim(),
        personas: personasM ? personasM[1].trim() : '',
        cuj:      cujM ? cujM[1].trim() : '',
      });
      continue;
    }
    // Format 2: ## Job Stories table (| JS-N: When I ... | Source |)
    if (/^## Job Stories/.test(section)) {
      let num = 0;
      for (const line of section.split('\n')) {
        if (!line.startsWith('| JS-')) continue;
        const cols = line.split('|').filter(c => c.trim());
        if (!cols.length) continue;
        num++;
        const quote = cols[0].trim().replace(/^JS-\d+:\s*/, '');
        stories.push({ num: String(num), quote, personas: '', cuj: '' });
      }
    }
  }
  return stories;
}

function parseKeyMetrics(src) {
  if (!src) return [];
  // Extract the first metric from Adoption, Outcome, Health, and Usage sections
  const metrics = [];
  const sectionOrder = ['Adoption', 'Outcome', 'Health', 'Usage'];
  for (const category of sectionOrder) {
    const re = new RegExp(`## ${category} Metrics\\n\\n1\\.\\s+\\*\\*([^*]+)\\*\\*`);
    const m = src.match(re);
    if (m) metrics.push({ label: category, name: m[1].trim() });
    if (metrics.length === 4) break;
  }
  return metrics;
}

function parsePrinciples(src) {
  if (!src) return [];
  const principles = [];
  const blocks = src.split(/\n(?=### )/);
  for (const block of blocks) {
    const titleM = block.match(/^### (.+)/);
    const scoreM = block.match(/\*\*Score\*\*:\s*([^\n]+)/);
    const rationaleM = block.match(/\*\*Rationale\*\*:\s*([^\n]+)/);
    if (!titleM || !scoreM) continue;
    const score = scoreM[1].trim();
    if (score === 'Insufficient evidence') continue;
    principles.push({
      title:    titleM[1].trim(),
      score:    score,
      rationale: rationaleM ? rationaleM[1].trim() : '',
    });
  }
  // Sort by score descending (2 > 1 > 0), take top 3
  return principles
    .sort((a, b) => Number(b.score) - Number(a.score))
    .slice(0, 3);
}

function parseJourneyStages(src) {
  if (!src) return [];
  const stages = [];
  const re = /### Stage (\d+): ([^\n]+)/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    stages.push({ num: m[1], name: m[2].trim() });
  }
  return stages;
}

function parsePDRs(dir) {
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir)
    .filter(f => f.includes(SLUG) && f.endsWith('.md'))
    .sort();
  return files.map(f => {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    const titleM   = src.match(/^# PDR-\d+: (.+)/m);
    const problemM = src.match(/## Problem Statement\n\n([^\n]+(?:\n[^\n]+)*?)(?:\n\n---|\n\n##)/);
    const patternM = src.match(/## Design Pattern\n\n\*\*([^*]+)\*\*/);
    const typeM    = (titleM ? titleM[1] : '').match(/^(Architecture|Scenario|JourneyMap|WireframePlan)\s*-\s*/i);
    return {
      file:    f,
      title:   titleM ? titleM[1].trim() : f,
      type:    typeM ? typeM[1] : '',
      problem: problemM ? problemM[1].replace(/\n/g, ' ').trim() : '',
      pattern: patternM ? patternM[1].trim() : '',
    };
  });
}

// ── Load artifacts ────────────────────────────────────────────────────────────

const synthesisRaw   = readFile(findFile(path.join(ARTIFACTS, '03.synthesis'), '-Synthesis.md'));
const metricsRaw     = readFile(findFile(path.join(ARTIFACTS, '07.briefs'), '-Metrics.md'));
const principlesRaw  = readFile(findFile(path.join(ARTIFACTS, '07.briefs'), '-DesignPrinciples.md'));
const journeyRaw     = readFile(findFile(path.join(ARTIFACTS, '04.strategy'), '-JourneyMap.md'));

const jobStories  = parseJobStories(synthesisRaw);
const keyMetrics  = parseKeyMetrics(metricsRaw);
const principles  = parsePrinciples(principlesRaw);
const stages      = parseJourneyStages(journeyRaw);
const pdrs        = parsePDRs(path.join(ARTIFACTS, '06.pdrs'));

if (!synthesisRaw)  console.log('Notice: No synthesis doc found — job stories section will be omitted.');
if (!metricsRaw)    console.log('Notice: No metrics doc found — key numbers section will be omitted.');
if (!principlesRaw) console.log('Notice: No design principles doc found — principles section will be omitted.');
if (!journeyRaw)    console.log('Notice: No journey map found — timeline section will be omitted.');
if (!pdrs.length)   console.log('Notice: No PDR files found — stage cards section will be omitted.');

// ── Styles (Swiss design tokens) ─────────────────────────────────────────────

const S = {
  sans:     "'IBM Plex Sans',sans-serif",
  label:    "font-size:0.69rem;font-weight:600;text-transform:uppercase;letter-spacing:0.14em;color:#aaaaaa;font-family:'IBM Plex Sans',sans-serif;margin-bottom:20px;",
  rule:     'height:1px;background:#cccccc;border:none;margin:56px 0;',
  card:     'border:1px solid #cccccc;padding:20px 24px;margin-bottom:8px;background:#ffffff;',
  mono:     "font-family:'IBM Plex Mono','Fira Code',monospace;font-size:0.75rem;",
  muted:    'color:#aaaaaa;',
  ink:      'color:#111111;',
  inkSoft:  'color:#888888;',
  accent:   '#e63946',
};

// ── Section builders ─────────────────────────────────────────────────────────

function buildJobStories() {
  if (!jobStories.length) return '';
  const cards = jobStories.map(s => `
    <div style="${S.card}">
      <div style="${S.mono}${S.muted}margin-bottom:8px;">JS${esc(s.num)}</div>
      <p style="font-family:${S.sans};font-size:1rem;line-height:1.65;color:#1d1d1f;margin:0 0 12px;">&ldquo;${esc(s.quote)}&rdquo;</p>
      ${s.personas ? `<div style="${S.mono}${S.muted}font-size:0.69rem;">${esc(s.personas)}</div>` : ''}
    </div>`).join('');
  return `
<div style="margin-bottom:56px;">
  <div style="${S.label}">Job Stories</div>
  ${cards}
</div>`;
}

function buildKeyNumbers() {
  if (!keyMetrics.length) return '';
  const cells = keyMetrics.map(m => `
    <div style="background:#ffffff;padding:24px 20px;border-right:1px solid rgba(0,0,0,0.08);">
      <div style="font-family:${S.sans};font-size:1.05rem;font-weight:700;color:#1d1d1f;margin-bottom:6px;line-height:1.2;">${esc(m.name)}</div>
      <div style="${S.mono}${S.muted}font-size:0.69rem;">${esc(m.label)}</div>
    </div>`).join('');
  return `
<div style="margin-bottom:56px;">
  <div style="${S.label}">Key Metrics</div>
  <div style="display:grid;grid-template-columns:repeat(${keyMetrics.length},1fr);border:1px solid rgba(0,0,0,0.08);border-radius:10px;overflow:hidden;">
    ${cells}
  </div>
</div>`;
}

function buildPrinciples() {
  if (!principles.length) return '';
  const scoreColor = s => s === '2' ? '#1d1d1f' : s === '1' ? '#6e6e73' : '#e63946';
  const cards = principles.map(p => `
    <div style="${S.card}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
        <div style="font-family:${S.sans};font-size:0.95rem;font-weight:600;color:#1d1d1f;line-height:1.3;">${esc(p.title)}</div>
        <div style="${S.mono}font-size:1rem;font-weight:700;color:${scoreColor(p.score)};flex-shrink:0;">${esc(p.score)}/2</div>
      </div>
      ${p.rationale ? `<div style="font-family:${S.sans};font-size:0.88rem;color:#6e6e73;margin-top:8px;line-height:1.55;">${esc(p.rationale)}</div>` : ''}
    </div>`).join('');
  return `
<div style="margin-bottom:56px;">
  <div style="${S.label}">Design Principles</div>
  ${cards}
</div>`;
}

function buildTimeline() {
  if (!stages.length) return '';
  const nodes = stages.map((s, i) => `
    <div style="display:flex;flex-direction:column;align-items:center;min-width:90px;flex:1;position:relative;z-index:1;">
      <div style="width:10px;height:10px;border-radius:50%;border:2px solid rgba(0,0,0,0.15);background:#ffffff;"></div>
      <div style="${S.mono}color:#86868b;font-size:0.65rem;margin-top:8px;">${String(s.num).padStart(2,'0')}</div>
      <div style="font-family:${S.sans};font-size:0.72rem;color:#424245;margin-top:3px;text-align:center;line-height:1.3;max-width:80px;">${esc(s.name)}</div>
    </div>`).join('');
  return `
<div style="margin-bottom:56px;">
  <div style="${S.label}">Journey Map — ${stages.length} Stages</div>
  <div style="overflow-x:auto;padding-bottom:8px;">
    <div style="display:flex;align-items:flex-start;min-width:max-content;padding:16px 0;position:relative;">
      <div style="position:absolute;top:20px;left:0;right:0;height:1px;background:rgba(0,0,0,0.08);z-index:0;"></div>
      ${nodes}
    </div>
  </div>
</div>`;
}

function buildPDRCards() {
  if (!pdrs.length) return '';
  const typeLabel = t => ({
    Architecture:   'PDR-001 · Architecture',
    Scenario:       'PDR-002 · Scenario',
    JourneyMap:     'PDR-003 · Journey Map',
    WireframePlan:  'PDR-004 · Wireframe Plan',
  }[t] || t);

  const cards = pdrs.map(p => `
    <div style="${S.card}">
      <div style="${S.mono}${S.muted}font-size:0.69rem;margin-bottom:6px;">${esc(typeLabel(p.type))}</div>
      ${p.pattern ? `<div style="font-family:${S.sans};font-size:0.95rem;font-weight:600;color:#1d1d1f;margin-bottom:8px;line-height:1.4;">${esc(p.pattern)}</div>` : ''}
      ${p.problem ? `<div style="font-family:${S.sans};font-size:0.85rem;color:#6e6e73;line-height:1.55;">${esc(p.problem.slice(0, 240))}${p.problem.length > 240 ? '…' : ''}</div>` : ''}
    </div>`).join('');

  return `
<div style="margin-bottom:56px;">
  <div style="${S.label}">PDR Chain</div>
  ${cards}
</div>`;
}

// ── Assemble ──────────────────────────────────────────────────────────────────

const sections = [
  buildJobStories(),
  buildKeyNumbers(),
  buildPrinciples(),
  buildTimeline(),
  buildPDRCards(),
].filter(Boolean);

if (!sections.length) {
  console.log('Notice: No upstream artifacts found — preamble.gen.ts will export an empty string.');
}

const html = sections.join(`\n<hr style="${S.rule}">\n`);

// ── Write output ──────────────────────────────────────────────────────────────

const ts = `// AUTO-GENERATED by scripts/build-showcase-context.js — do not edit manually
// Run: node scripts/build-showcase-context.js --slug ${SLUG}

export const preamble = \`
${html.replace(/`/g, '\\`').replace(/\$\{/g, '\\${')}
\`;
`;

fs.writeFileSync(OUT_FILE, ts, 'utf8');
console.log(`Written: ${path.relative(ROOT, OUT_FILE)}`);

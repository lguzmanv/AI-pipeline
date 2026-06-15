#!/usr/bin/env node
/**
 * build-alternatives.js
 * Reads the solutions doc and generates output/016.*.Slug-Alternatives.html
 * from Alternative Approach A–D sections (2 grounded, 2 ambitious).
 *
 * If no alternatives are found, exits silently with a notice.
 *
 * Usage: node scripts/build-alternatives.js
 */

'use strict';

const fs   = require('fs');
const path = require('path');

const ROOT      = path.join(__dirname, '..');
const SOLUTIONS = path.join(ROOT, 'output/PROCESS ARTIFACTS/05.solutions');

// ── Find solutions file ───────────────────────────────────────────────────

const solutionsFile = fs.readdirSync(SOLUTIONS)
  .filter(f => f.endsWith('-Solutions.md'))
  .sort()
  .pop();

if (!solutionsFile) {
  console.log('build-alternatives: no solutions file found — skipping.');
  process.exit(0);
}

const raw = fs.readFileSync(path.join(SOLUTIONS, solutionsFile), 'utf8');

// Derive slug and date from filename: NNN.YY.MM.DD.Slug-Solutions.md
const fileBase  = path.basename(solutionsFile, '.md');
const slugMatch = fileBase.match(/^(\d+)\.(\d+\.\d+\.\d+)\.(.+)-Solutions$/);
const seqNum    = slugMatch ? String(Number(slugMatch[1]) + 10).padStart(3, '0') : '016';
const dateStr   = slugMatch ? slugMatch[2] : '';
const slugStr   = slugMatch ? slugMatch[3] : 'Project';
const OUT_FILE  = path.join(ROOT, `output/${seqNum}.${dateStr}.${slugStr}-Alternatives.html`);

// ── Parse alternatives ────────────────────────────────────────────────────

function parseAlternative(label, src) {
  const re = new RegExp(
    `### Alternative Approach ${label}: ([^\\n]+)\\n([\\s\\S]*?)(?=\\n### Alternative Approach |\\n---\\s*$|$)`,
    'i'
  );
  const m = src.match(re);
  if (!m) return null;

  const name = m[1].trim();
  const body = m[2];

  function field(key) {
    const fr = new RegExp(`\\*\\*${key}\\*\\*:?\\s*([^\\n]+(?:\\n(?!\\*\\*)[^\\n]+)*)`, 'i');
    const fm = body.match(fr);
    return fm ? fm[1].trim() : '';
  }

  return {
    name,
    tier:        field('Tier'),
    frame:       field('Frame'),
    concept:     field('Concept'),
    jobStories:  field('How it satisfies the job stories'),
    difference:  field('Key difference from recommended'),
    tradeoff:    field('Tradeoff'),
    rating:      field('Innovation rating'),
  };
}

const alts = ['A', 'B', 'C', 'D'].map(l => parseAlternative(l, raw));
const hasAny = alts.some(Boolean);

if (!hasAny) {
  console.log('build-alternatives: no alternative approaches found in solutions doc — skipping.');
  console.log('  Run solution-generation to populate alternatives, then rebuild.');
  process.exit(0);
}

// ── Derive feature title ──────────────────────────────────────────────────

const titleMatch = raw.match(/^# (.+)$/m);
const featureTitle = titleMatch
  ? titleMatch[1].replace(/-Solutions$/, '').replace(/^\d+\.\d+\.\d+\.\d+\./, '').replace(/-/g, ' ')
  : slugStr.replace(/-/g, ' ');

// ── Helpers ───────────────────────────────────────────────────────────────

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ratingColor(r) {
  const s = (r || '').toLowerCase();
  if (s.includes('transformative')) return '#34c759';
  if (s.includes('innovative'))     return '#007aff';
  return '#aeaeb2';
}

function renderList(text) {
  if (!text) return '';
  const lines = text.split(/\n/).map(l => l.trim()).filter(Boolean)
    .map(l => `<li>${esc(l.replace(/^[-–•]\s*/, '').replace(/^\d+\.\s*/, ''))}</li>`);
  return lines.length ? `<ul>${lines.join('')}</ul>` : '';
}

function tierDesc(tier) {
  const s = (tier || '').toLowerCase();
  if (s.includes('ambitious')) return 'Fewer constraints — challenges PRD assumptions to reveal what\'s possible';
  return 'Different conceptual frame — viable within existing product constraints';
}

function ratingDesc(rating) {
  const s = (rating || '').toLowerCase();
  if (s.includes('transformative')) return 'Significant shift that reframes the approach';
  if (s.includes('innovative'))     return 'Novel solution with meaningful departure from convention';
  return 'Safe, lower-effort improvement on the current direction';
}

function card(alt, letter) {
  if (!alt) return '<div class="card card--empty"></div>';
  const isAmbitious = (alt.tier || '').toLowerCase().includes('ambitious');
  const jobList   = renderList(alt.jobStories);

  return `
    <div class="card${isAmbitious ? ' card--ambitious' : ''}">
      <div class="alt-labels">
        ${alt.tier ? `<div class="alt-label-row${isAmbitious ? ' alt-label-row--ambitious' : ''}"><span class="alt-label-term">${esc(alt.tier)}</span><span class="alt-label-desc">${esc(tierDesc(alt.tier))}</span></div>` : ''}
        ${alt.rating ? `<div class="alt-label-row"><span class="alt-label-term">${esc(alt.rating)}</span><span class="alt-label-desc">${esc(ratingDesc(alt.rating))}</span></div>` : ''}
      </div>

      <h2 class="card-title">${esc(alt.name)}</h2>

      <div class="section">
        <div class="section-label">Frame</div>
        <p>${esc(alt.frame)}</p>
      </div>

      <div class="section">
        <div class="section-label">Concept</div>
        <p>${esc(alt.concept)}</p>
      </div>

      ${jobList ? `<div class="section"><div class="section-label">Satisfies job stories</div>${jobList}</div>` : ''}

      <div class="section">
        <div class="section-label">Key difference from recommended</div>
        <p>${esc(alt.difference)}</p>
      </div>

      <div class="tradeoff">
        <div class="section-label">Tradeoff</div>
        <p>${esc(alt.tradeoff)}</p>
      </div>
    </div>`;
}

// ── CSS ───────────────────────────────────────────────────────────────────

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;700;800&family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --white:     #ffffff;
    --black:     #111111;
    --red:       #e63946;
    --panel:     #f4f4f4;
    --rule:      #cccccc;
    --ink-mid:   #333333;
    --ink-soft:  #888888;
    --ink-ghost: #aaaaaa;
    --accent-bg: rgba(230,57,70,0.06);
  }

  body {
    font-family: 'IBM Plex Sans', sans-serif;
    background: var(--white);
    color: var(--black);
    font-size: 15px;
    line-height: 1.6;
    min-height: 100vh;
    padding: 48px 24px 80px;
    -webkit-font-smoothing: antialiased;
  }

  .header { max-width: 1100px; margin: 0 auto 48px; }
  .header-eyebrow {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: 11px; letter-spacing: 0.18em;
    text-transform: uppercase; color: var(--ink-ghost); margin-bottom: 10px;
  }
  .header-title {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: clamp(36px, 6vw, 64px);
    line-height: 0.95; letter-spacing: -0.01em; text-transform: uppercase;
    color: var(--black); margin-bottom: 16px;
  }
  .header-sub { font-size: 13px; color: var(--ink-soft); font-weight: 300; }

  .tier-section { max-width: 1100px; margin: 0 auto 48px; }
  .tier-header {
    display: flex; align-items: baseline; gap: 16px;
    margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px solid var(--black);
  }
  .tier-title {
    font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 13px;
    letter-spacing: 0.16em; text-transform: uppercase; color: var(--black);
  }
  .tier-title--ambitious { color: var(--red); }
  .tier-desc { font-size: 13px; color: var(--ink-soft); font-weight: 300; }

  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: var(--rule); border: 1px solid var(--rule); }
  .grid--single { grid-template-columns: 1fr; }
  @media (max-width: 740px) { .grid { grid-template-columns: 1fr; } }

  .card { background: var(--white); padding: 28px; display: flex; flex-direction: column; gap: 16px; }
  .card--ambitious { background: var(--panel); }
  .card--empty { display: none; }

  .alt-labels { display: flex; flex-direction: column; gap: 6px; }
  .alt-label-row { display: flex; align-items: baseline; gap: 10px; }
  .alt-label-term {
    font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 10px;
    letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-soft);
    background: var(--panel); border: 1px solid var(--rule); padding: 2px 7px;
    white-space: nowrap; flex-shrink: 0;
  }
  .alt-label-row--ambitious .alt-label-term { background: var(--accent-bg); color: var(--red); border-color: rgba(230,57,70,0.2); }
  .alt-label-desc { font-size: 12px; color: var(--ink-ghost); font-weight: 300; line-height: 1.4; }

  .card-title {
    font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 22px;
    letter-spacing: 0.01em; text-transform: uppercase; color: var(--black); line-height: 1.1;
  }

  .section { display: flex; flex-direction: column; gap: 4px; }
  .section-label {
    font-family: 'IBM Plex Sans', sans-serif; font-size: 10px; font-weight: 600;
    letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-ghost);
  }
  .section p { font-size: 13.5px; color: var(--ink-mid); line-height: 1.6; font-weight: 300; }
  .section ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }
  .section ul li { font-size: 13.5px; color: var(--ink-mid); line-height: 1.55; padding-left: 14px; position: relative; font-weight: 300; }
  .section ul li::before { content: ''; position: absolute; left: 0; top: 8px; width: 4px; height: 4px; background: var(--rule); }

  .tradeoff {
    display: flex; flex-direction: column; gap: 4px;
    border-left: 3px solid var(--ink-ghost); padding: 10px 14px;
    margin-top: auto; background: var(--panel);
  }
  .tradeoff p { font-size: 13px; color: var(--ink-mid); line-height: 1.55; font-weight: 300; }

  .empty-state { max-width: 1100px; margin: 80px auto; text-align: center; color: var(--ink-ghost); font-size: 15px; line-height: 1.6; }
  .empty-state strong {
    display: block; font-family: 'Barlow Condensed', sans-serif; font-weight: 800;
    font-size: 24px; text-transform: uppercase; color: var(--ink-soft); margin-bottom: 8px;
  }
`;

// ── Assemble HTML ─────────────────────────────────────────────────────────

const [altA, altB, altC, altD] = alts;
const grounded  = altA || altB;
const ambitious = altC || altD;

let bodyHtml;

if (!grounded && !ambitious) {
  bodyHtml = `<div class="empty-state"><strong>No alternatives yet</strong>Re-run solution-generation with the updated skill to populate this page.</div>`;
} else {
  const sections = [];

  if (grounded) {
    const singleGround = !(altA && altB);
    sections.push(`
      <div class="tier-section">
        <div class="grid${singleGround ? ' grid--single' : ''}">
          ${card(altA, 'A')}
          ${card(altB, 'B')}
        </div>
      </div>`);
  }

  if (ambitious) {
    const singleAmb = !(altC && altD);
    sections.push(`
      <div class="tier-section">
        <div class="grid${singleAmb ? ' grid--single' : ''}">
          ${card(altC, 'C')}
          ${card(altD, 'D')}
        </div>
      </div>`);
  }

  bodyHtml = sections.join('\n');
}

const altCount = alts.filter(Boolean).length;
const subLine  = altCount > 0
  ? `${altCount} alternative framing${altCount !== 1 ? 's' : ''} — ${alts.filter(a => a && (a.tier||'').toLowerCase().includes('grounded')).length} grounded, ${alts.filter(a => a && (a.tier||'').toLowerCase().includes('ambitious')).length} ambitious.`
  : 'Run solution-generation to populate this page.';

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(featureTitle)} — Alternative Approaches</title>
  <style>${css}</style>
</head>
<body>
  <div class="header">
    <div class="header-eyebrow">Solution Exploration</div>
    <h1 class="header-title">${esc(featureTitle)}</h1>
    <p class="header-sub">${subLine}</p>
  </div>
  ${bodyHtml}
</body>
</html>
`;

// ── Write output ──────────────────────────────────────────────────────────

fs.writeFileSync(OUT_FILE, html, 'utf8');
console.log('Written:', path.relative(ROOT, OUT_FILE));
console.log('Size:', (fs.statSync(OUT_FILE).size / 1024).toFixed(1) + ' KB');

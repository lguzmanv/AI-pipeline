#!/usr/bin/env node
/**
 * build-alts-showcase.js
 * Generates a two-tab deliverable: Alternatives + Showcase.
 *
 * Usage: node scripts/build-alts-showcase.js
 */

'use strict';

const fs   = require('fs');
const path = require('path');

const ROOT      = path.join(__dirname, '..');
const SOLUTIONS = path.join(ROOT, 'output/PROCESS ARTIFACTS/05.solutions');
const SHOWCASES = path.join(ROOT, 'output/PROCESS ARTIFACTS/08.showcases');

// ── Find source files ────────────────────────────────────────────────────

const solutionsFile = fs.readdirSync(SOLUTIONS).filter(f => f.endsWith('-Solutions.md')).sort().pop();
if (!solutionsFile) { console.error('No solutions file found.'); process.exit(1); }

const showcaseFile = fs.readdirSync(SHOWCASES).filter(f => f.includes('Wireframes') && f.endsWith('.html')).sort().pop();
if (!showcaseFile) { console.error('No wireframe showcase found.'); process.exit(1); }

const solutionsRaw = fs.readFileSync(path.join(SOLUTIONS, solutionsFile), 'utf8');

// Derive output filename
const fileBase  = path.basename(solutionsFile, '.md');
const slugMatch = fileBase.match(/^(\d+)\.(\d+\.\d+\.\d+)\.(.+)-Solutions$/);
const seqNum    = slugMatch ? String(Number(slugMatch[1]) + 11).padStart(3, '0') : '042';
const dateStr   = slugMatch ? slugMatch[2] : '';
const slugStr   = slugMatch ? slugMatch[3] : 'Project';
const OUT_FILE  = path.join(ROOT, `output/${seqNum}.${dateStr}.${slugStr}-AltShowcase.html`);

// ── Parse alternatives ───────────────────────────────────────────────────

function parseAlternative(label, src) {
  const re = new RegExp(
    `### Alternative Approach ${label}: ([^\\n]+)\\n([\\s\\S]*?)(?=\\n### Alternative Approach |\\n---\\s*$|$)`, 'i'
  );
  const m = src.match(re);
  if (!m) return null;
  const body = m[2];
  function field(key) {
    const fm = body.match(new RegExp(`\\*\\*${key}\\*\\*:?\\s*([^\\n]+(?:\\n(?!\\*\\*)[^\\n]+)*)`, 'i'));
    return fm ? fm[1].trim() : '';
  }
  return {
    name:       m[1].trim(),
    tier:       field('Tier'),
    frame:      field('Frame'),
    concept:    field('Concept'),
    jobStories: field('How it satisfies the job stories'),
    difference: field('Key difference from recommended'),
    tradeoff:   field('Tradeoff'),
    rating:     field('Innovation rating'),
  };
}

const alts = ['A', 'B', 'C', 'D'].map(l => parseAlternative(l, solutionsRaw));
if (!alts.some(Boolean)) { console.error('No alternatives found in solutions doc.'); process.exit(1); }

// ── Helpers ──────────────────────────────────────────────────────────────

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function ratingColor(r) {
  const s = (r || '').toLowerCase();
  if (s.includes('transformative')) return '#34c759';
  if (s.includes('innovative'))     return '#007aff';
  return '#aeaeb2';
}

function renderList(text) {
  if (!text) return '';
  const items = text.split(/\n/).map(l => l.trim()).filter(Boolean)
    .map(l => `<li>${esc(l.replace(/^[-–•]\s*/, '').replace(/^\d+\.\s*/, ''))}</li>`);
  return items.length ? `<ul>${items.join('')}</ul>` : '';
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

function altCard(alt, letter) {
  if (!alt) return '<div class="alt-card alt-card--empty"></div>';
  const isAmbitious = (alt.tier || '').toLowerCase().includes('ambitious');
  const jobList     = renderList(alt.jobStories);
  return `
    <div class="alt-card${isAmbitious ? ' alt-card--ambitious' : ''}">
      <div class="alt-labels">
        ${alt.tier ? `<div class="alt-label-row${isAmbitious ? ' alt-label-row--ambitious' : ''}"><span class="alt-label-term">${esc(alt.tier)}</span><span class="alt-label-desc">${esc(tierDesc(alt.tier))}</span></div>` : ''}
        ${alt.rating ? `<div class="alt-label-row"><span class="alt-label-term">${esc(alt.rating)}</span><span class="alt-label-desc">${esc(ratingDesc(alt.rating))}</span></div>` : ''}
      </div>
      <h2 class="alt-card-title">${esc(alt.name)}</h2>
      <div class="alt-section"><div class="alt-section-label">Frame</div><p>${esc(alt.frame)}</p></div>
      <div class="alt-section"><div class="alt-section-label">Concept</div><p>${esc(alt.concept)}</p></div>
      ${jobList ? `<div class="alt-section"><div class="alt-section-label">Satisfies job stories</div>${jobList}</div>` : ''}
      <div class="alt-section"><div class="alt-section-label">Key difference from recommended</div><p>${esc(alt.difference)}</p></div>
      <div class="alt-tradeoff"><div class="alt-section-label">Tradeoff</div><p>${esc(alt.tradeoff)}</p></div>
    </div>`;
}

function buildAltsHtml() {
  const [altA, altB, altC, altD] = alts;
  const sections = [];
  if (altA || altB) {
    const singleGround = !(altA && altB);
    sections.push(`
    <div class="alt-tier-section">
      <div class="alt-grid${singleGround ? ' alt-grid--single' : ''}">${altCard(altA, 'A')}${altCard(altB, 'B')}</div>
    </div>`);
  }
  if (altC || altD) {
    const singleAmb = !(altC && altD);
    sections.push(`
    <div class="alt-tier-section">
      <div class="alt-grid${singleAmb ? ' alt-grid--single' : ''}">${altCard(altC, 'C')}${altCard(altD, 'D')}</div>
    </div>`);
  }
  return sections.join('\n');
}

// Derive feature title
const titleMatch = solutionsRaw.match(/^# (.+)$/m);
const featureTitle = titleMatch
  ? titleMatch[1].replace(/-Solutions$/, '').replace(/^\d+\.\d+\.\d+\.\d+\./, '').replace(/-/g, ' ')
  : slugStr.replace(/-/g, ' ');

// Showcase iframe src — relative from output/ to the showcases subfolder
const showcaseSrc = `PROCESS ARTIFACTS/08.showcases/${showcaseFile}`;

// ── CSS ──────────────────────────────────────────────────────────────────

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
    --nav-h:     49px;
  }

  body {
    font-family: 'IBM Plex Sans', sans-serif;
    background: var(--white);
    color: var(--black);
    font-size: 15px;
    line-height: 1.6;
    -webkit-font-smoothing: antialiased;
  }

  /* Tab bar */
  .tab-bar {
    position: sticky; top: 0; z-index: 100;
    background: var(--white); border-bottom: 1px solid var(--rule);
    display: flex; align-items: stretch;
    padding: 0 48px; height: var(--nav-h);
  }
  .nav-brand {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: 13px; letter-spacing: 0.18em; text-transform: uppercase;
    color: var(--black); display: flex; align-items: center;
    padding-right: 32px; border-right: 1px solid var(--rule);
    flex-shrink: 0; white-space: nowrap;
  }
  .tab-pill { display: flex; align-items: stretch; gap: 0; }
  .nav-tab {
    background: transparent; border: none; border-bottom: 2px solid transparent;
    cursor: pointer; padding: 0 20px;
    font-family: 'IBM Plex Sans', sans-serif; font-size: 11px; font-weight: 500;
    letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-soft);
    transition: color 0.15s, border-color 0.15s; white-space: nowrap;
    flex-shrink: 0; user-select: none;
  }
  .nav-tab:hover { color: var(--black); }
  .nav-tab.active { color: var(--red); border-bottom-color: var(--red); font-weight: 600; }

  /* Panels */
  .panel { display: none; }
  .panel.active { display: block; }

  /* Showcase iframe */
  .showcase-frame { width: 100%; height: calc(100vh - var(--nav-h)); border: none; display: block; }

  /* Alternatives layout */
  .alt-wrap { padding: 48px 64px 80px; }

  .alt-header { margin-bottom: 48px; padding-bottom: 24px; border-bottom: 2px solid var(--black); }
  .alt-header-eyebrow {
    font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 11px;
    letter-spacing: 0.18em; text-transform: uppercase; color: var(--ink-ghost); margin-bottom: 10px;
  }
  .alt-header-title {
    font-family: 'Barlow Condensed', sans-serif; font-weight: 800;
    font-size: clamp(32px, 5vw, 56px); line-height: 0.95; letter-spacing: -0.01em;
    text-transform: uppercase; color: var(--black); margin-bottom: 14px;
  }
  .alt-header-sub { font-size: 13px; color: var(--ink-soft); font-weight: 300; }

  .alt-tier-section { margin-bottom: 48px; }
  .alt-tier-header {
    display: flex; align-items: baseline; gap: 16px;
    margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px solid var(--black);
  }
  .alt-tier-title {
    font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 13px;
    letter-spacing: 0.16em; text-transform: uppercase; color: var(--black);
  }
  .alt-tier-title--ambitious { color: var(--red); }
  .alt-tier-desc { font-size: 13px; color: var(--ink-soft); font-weight: 300; }
  .alt-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: var(--rule); border: 1px solid var(--rule); }
  .alt-grid--single { grid-template-columns: 1fr; }
  @media (max-width: 740px) { .alt-grid { grid-template-columns: 1fr; } }

  .alt-card { background: var(--white); padding: 28px; display: flex; flex-direction: column; gap: 16px; }
  .alt-card--ambitious { background: var(--panel); }
  .alt-card--empty { display: none; }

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
  .alt-card-title {
    font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 22px;
    letter-spacing: 0.01em; text-transform: uppercase; color: var(--black); line-height: 1.1;
  }
  .alt-section { display: flex; flex-direction: column; gap: 4px; }
  .alt-section-label {
    font-family: 'IBM Plex Sans', sans-serif; font-size: 10px; font-weight: 600;
    letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-ghost);
  }
  .alt-section p { font-size: 13.5px; color: var(--ink-mid); line-height: 1.6; font-weight: 300; }
  .alt-section ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }
  .alt-section ul li { font-size: 13.5px; color: var(--ink-mid); line-height: 1.55; padding-left: 14px; position: relative; font-weight: 300; }
  .alt-section ul li::before { content: ''; position: absolute; left: 0; top: 8px; width: 4px; height: 4px; background: var(--rule); }
  .alt-tradeoff {
    display: flex; flex-direction: column; gap: 4px;
    border-left: 3px solid var(--ink-ghost); padding: 10px 14px;
    margin-top: auto; background: var(--panel);
  }
  .alt-tradeoff p { font-size: 13px; color: var(--ink-mid); line-height: 1.55; font-weight: 300; }
`;

// ── Assemble HTML ────────────────────────────────────────────────────────

const altCount   = alts.filter(Boolean).length;
const groundedN  = alts.filter(a => a && (a.tier || '').toLowerCase().includes('grounded')).length;
const ambitiousN = alts.filter(a => a && (a.tier || '').toLowerCase().includes('ambitious')).length;
const subLine    = `${altCount} alternative framings — ${groundedN} grounded, ${ambitiousN} ambitious.`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(featureTitle)} — Alternatives &amp; Showcase</title>
  <style>${css}</style>
</head>
<body>

<div class="tab-bar">
  <span class="nav-brand">${esc(featureTitle)}</span>
  <div class="tab-pill">
    <button class="nav-tab active" data-panel="alternatives">Alternatives</button>
    <button class="nav-tab" data-panel="showcase">Showcase</button>
  </div>
</div>

<div id="alternatives" class="panel active">
  <div class="alt-wrap">
    <div class="alt-header">
      <div class="alt-header-eyebrow">Solution Exploration</div>
      <h1 class="alt-header-title">${esc(featureTitle)}</h1>
      <p class="alt-header-sub">${subLine}</p>
    </div>
    ${buildAltsHtml()}
  </div>
</div>

<div id="showcase" class="panel">
  <iframe class="showcase-frame" src="${esc(showcaseSrc)}" title="Wireframe Showcase"></iframe>
</div>

<script>
  document.querySelectorAll('.nav-tab').forEach(function(tab) {
    tab.addEventListener('click', function() {
      document.querySelectorAll('.nav-tab').forEach(function(t) { t.classList.remove('active'); });
      document.querySelectorAll('.panel').forEach(function(p) { p.classList.remove('active'); });
      tab.classList.add('active');
      document.getElementById(tab.dataset.panel).classList.add('active');
    });
  });
</script>

</body>
</html>
`;

// ── Write output ─────────────────────────────────────────────────────────

fs.writeFileSync(OUT_FILE, html, 'utf8');
console.log('Written:', path.relative(ROOT, OUT_FILE));
console.log('Size:', (fs.statSync(OUT_FILE).size / 1024).toFixed(1) + ' KB');

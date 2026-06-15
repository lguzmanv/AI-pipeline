#!/usr/bin/env node
/**
 * build-showcase-hub.js
 * Generates the default deliverables hub: Feature Brief + Showcase + Alternatives.
 * Feature Brief tab is omitted gracefully if no FeatureBrief.md exists for the slug.
 *
 * Usage: node scripts/build-showcase-hub.js --slug <Slug> [--seq <NNN>]
 *
 * Auto-discovers:
 *   - output/PROCESS ARTIFACTS/08.showcases/*<Slug>*-Wireframes.html
 *   - output/PROCESS ARTIFACTS/05.solutions/*<Slug>*-Solutions.md
 *   - output/PROCESS ARTIFACTS/07.briefs/*<Slug>*-FeatureBrief.md
 *
 * Outputs: [<NNN>.]YY.MM.DD.<Slug>-Deliverables.html  (project root)
 */

'use strict';

const fs   = require('fs');
const path = require('path');

const args    = process.argv.slice(2);
const slugIdx = args.indexOf('--slug');
const slug    = slugIdx >= 0 ? args[slugIdx + 1] : null;
if (!slug) { console.error('Usage: build-showcase-hub.js --slug <Slug> [--seq <NNN>]'); process.exit(1); }

const seqIdx  = args.indexOf('--seq');
const seq     = seqIdx >= 0 ? args[seqIdx + 1] : null;
const today   = new Date();
const dateStr = `${String(today.getFullYear()).slice(2)}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
const prefix  = seq ? `${seq}.${dateStr}` : dateStr;

const ROOT      = path.join(__dirname, '..');
const SHOWCASES = path.join(ROOT, 'output/PROCESS ARTIFACTS/08.showcases');
const SOLUTIONS = path.join(ROOT, 'output/PROCESS ARTIFACTS/05.solutions');
const BRIEFS    = path.join(ROOT, 'output/PROCESS ARTIFACTS/07.briefs');
const OUT_FILE  = path.join(ROOT, `${prefix}.${slug}-Deliverables.html`);

// ── Auto-discover source files ────────────────────────────────────────────────

const showcaseFile = fs.readdirSync(SHOWCASES)
  .filter(f => f.includes(slug) && f.endsWith('-Wireframes.html'))
  .sort().pop();
if (!showcaseFile) {
  console.error(`Error: No *${slug}*-Wireframes.html found in output/PROCESS ARTIFACTS/08.showcases/`);
  process.exit(1);
}

const solutionsFile = fs.readdirSync(SOLUTIONS)
  .filter(f => f.includes(slug) && f.endsWith('-Solutions.md'))
  .sort().pop();
const solutionsRaw = solutionsFile ? fs.readFileSync(path.join(SOLUTIONS, solutionsFile), 'utf8') : null;
if (!solutionsRaw) console.log('Notice: No solutions doc found — Alternatives tab will be omitted.');

const featureBriefFile = fs.existsSync(BRIEFS)
  ? fs.readdirSync(BRIEFS).filter(f => f.includes(slug) && f.endsWith('-FeatureBrief.md')).sort().pop()
  : null;
const featureBrief = featureBriefFile ? fs.readFileSync(path.join(BRIEFS, featureBriefFile), 'utf8') : null;
if (!featureBrief) console.log('Notice: No FeatureBrief.md found — Feature Brief tab will be omitted.');

const runtimeJS = fs.readFileSync(path.join(__dirname, 'deliverables-runtime.js'), 'utf8');

// ── Parse alternatives ────────────────────────────────────────────────────────

function parseAlternative(label, src) {
  const re = new RegExp(
    `#{2,3} Alternative Approach ${label}: ([^\\n]+)\\n([\\s\\S]*?)(?=\\n#{2,3} Alternative Approach |\\n---\\s*$|$)`, 'i'
  );
  const m = src.match(re);
  if (!m) return null;
  const body = m[2];
  function field(key) {
    const fm = body.match(new RegExp(`\\*\\*${key}\\*\\*:?\\s*([^\\n]+(?:\\n(?!\\*\\*)[^\\n]+)*)`, 'i'));
    return fm ? fm[1].trim() : '';
  }
  return {
    name: m[1].trim(), tier: field('Tier'), frame: field('Frame'), concept: field('Concept'),
    jobStories: field('How it satisfies the job stories'), difference: field('Key difference from recommended'),
    tradeoff: field('Tradeoff'), rating: field('Innovation rating')
  };
}

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function safeForScriptTag(s) {
  return s.replace(/<\/script>/gi, '<\\/script>');
}

function ratingColor(r) {
  const s = (r || '').toLowerCase();
  if (s.includes('transformative')) return '#111111';
  if (s.includes('innovative'))     return '#e63946';
  return '#888888';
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
  if (!alt) return '';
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

const alts    = solutionsRaw ? ['A', 'B', 'C', 'D'].map(l => parseAlternative(l, solutionsRaw)) : [null, null, null, null];
const hasAlts = alts.some(Boolean);
const [altA, altB, altC, altD] = alts;
if (!hasAlts) console.log('Notice: No alternatives found in solutions doc — Alternatives tab will be omitted.');

function buildAltsHtml() {
  const sections = [];
  if (altA || altB) {
    const single = !(altA && altB);
    sections.push(`
    <div class="alt-tier-section">
      <div class="alt-grid${single ? ' alt-grid--single' : ''}">${altCard(altA, 'A')}${altCard(altB, 'B')}</div>
    </div>`);
  }
  if (altC || altD) {
    const single = !(altC && altD);
    sections.push(`
    <div class="alt-tier-section">
      <div class="alt-grid${single ? ' alt-grid--single' : ''}">${altCard(altC, 'C')}${altCard(altD, 'D')}</div>
    </div>`);
  }
  return sections.join('\n');
}

// ── Readable product name ─────────────────────────────────────────────────────

const productName = slug.replace(/([A-Z])/g, ' $1').trim();

// ── CSS ───────────────────────────────────────────────────────────────────────

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;700;800&family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --white:     #ffffff;
    --black:     #111111;
    --red:       #e63946;
    --panel:     #f4f4f4;
    --rule:      #cccccc;
    --ink:       #111111;
    --ink-mid:   #333333;
    --ink-soft:  #888888;
    --ink-ghost: #aaaaaa;
    --accent:    #e63946;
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

  .tab-bar {
    position: sticky; top: 0; z-index: 100;
    background: var(--white);
    border-bottom: 1px solid var(--rule);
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

  .panel { display: none; }
  .panel.active { display: block; }
  .panel--fullheight.active { display: flex; flex-direction: column; height: calc(100vh - var(--nav-h)); }

  /* Showcase iframe */
  .showcase-frame { flex: 1; width: 100%; border: none; display: block; }

  /* Brief layout */
  .brief-layout { display: flex; align-items: flex-start; }
  .brief-sidenav {
    width: 196px; flex-shrink: 0;
    position: sticky; top: var(--nav-h);
    height: calc(100vh - var(--nav-h)); overflow-y: auto;
    padding: 36px 0 32px 48px; border-right: 1px solid var(--rule);
  }
  .brief-nav-label {
    display: block; font-family: 'Barlow Condensed', sans-serif; font-weight: 800;
    font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--ink-ghost);
    padding-bottom: 10px; margin-bottom: 8px; border-bottom: 1px solid var(--rule);
  }
  .brief-nav-item {
    display: block; width: 100%; text-align: left; background: none; border: none; cursor: pointer;
    font-family: 'IBM Plex Sans', sans-serif; font-size: 11px; font-weight: 500;
    letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-soft);
    padding: 7px 0; line-height: 1.4; transition: color 0.15s;
  }
  .brief-nav-item:hover { color: var(--black); }
  .brief-nav-item.active { color: var(--red); font-weight: 600; }
  .brief-sidenav { counter-reset: brief-nav-n; }
  .brief-nav-item::before { counter-increment: brief-nav-n; content: counter(brief-nav-n) '.'; font-size: 9px; font-weight: 700; color: var(--ink-ghost); margin-right: 5px; }
  .brief-layout .brief-wrap { max-width: none; margin: 0; }
  .brief-layout .brief { max-width: 740px; }

  .panel-masthead { padding: 48px 64px 32px; border-bottom: 1px solid var(--rule); }
  .panel-masthead h1 { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: clamp(48px, 7vw, 88px); line-height: 0.9; letter-spacing: -0.01em; text-transform: uppercase; color: var(--black); margin-left: -3px; margin-bottom: 0; }
  .panel-masthead p { font-family: 'IBM Plex Sans', sans-serif; font-size: 14px; color: var(--ink-soft); font-weight: 300; margin-top: 16px; line-height: 1.6; }

  .brief-wrap { flex: 1; min-width: 0; padding: 48px 64px 100px; }
  .brief { display: flex; flex-direction: column; gap: 0; max-width: 740px; }

  .brief-masthead { padding-bottom: 32px; border-bottom: 1px solid var(--rule); }
  .brief-section-card { padding: 32px 0; border-bottom: 1px solid var(--rule); }
  .brief-section-card:last-child { border-bottom: none; }
  .feature-list { display: flex; flex-direction: column; gap: 0; margin-top: 24px; }
  .feature-block { background: none; border: none; border-radius: 0; padding: 28px 0; border-top: 1px solid var(--rule); }
  .feature-block:first-child { border-top: none; padding-top: 0; }

  /* Brief typography */
  .brief h1 { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: clamp(48px, 7vw, 88px); line-height: 0.9; letter-spacing: -0.01em; text-transform: uppercase; color: var(--black); margin-left: -3px; margin-bottom: 24px; }
  .brief h2 { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 28px; letter-spacing: 0.02em; text-transform: uppercase; color: var(--black); margin-top: 0; margin-bottom: 20px; }
  .brief h3 { font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 20px; text-transform: uppercase; letter-spacing: 0.02em; margin-top: 0; margin-bottom: 10px; color: var(--black); }
  .brief h4 { font-family: 'IBM Plex Sans', sans-serif; font-size: 10.5px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-soft); margin-top: 20px; margin-bottom: 6px; }
  .brief p  { color: var(--ink-mid); margin-bottom: 13px; line-height: 1.75; font-size: 14.5px; font-weight: 300; max-width: 640px; }
  .brief ul, .brief ol { margin: 0 0 14px 20px; }
  .brief li { margin-bottom: 6px; color: var(--ink-mid); font-size: 14px; line-height: 1.65; font-weight: 300; }
  .brief li ul, .brief li ol { margin-top: 5px; margin-bottom: 5px; }
  .brief blockquote { border-left: 3px solid var(--red); padding: 10px 18px; margin: 16px 0; background: var(--accent-bg); }
  .brief blockquote p { margin: 0; color: var(--ink-mid); font-style: italic; font-size: 14.5px; max-width: none; }
  .brief hr { display: none; }
  .brief code { font-family: 'IBM Plex Mono', monospace; font-size: 12.5px; background: var(--panel); padding: 1px 5px; color: var(--ink-mid); }
  .brief pre { background: #111111; padding: 16px 20px; margin: 16px 0; overflow-x: auto; }
  .brief pre code { background: none; color: #e2e8f0; padding: 0; font-size: 13px; line-height: 1.55; }
  .brief table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13.5px; }
  .brief th { text-align: left; padding: 8px 12px; background: var(--panel); border: 1px solid var(--rule); font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-soft); }
  .brief td { padding: 8px 12px; border: 1px solid var(--rule); vertical-align: top; color: var(--ink-mid); font-size: 14px; font-weight: 300; }
  .brief tr:nth-child(even) td { background: var(--panel); }
  .brief a { color: var(--black); text-decoration: underline; }
  .brief a:hover { color: var(--red); }

  /* Alternatives */
  .alt-wrap { padding: 48px 64px 80px; }
  .alt-tier-section { margin-bottom: 48px; }
  .alt-tier-header { display: flex; align-items: baseline; gap: 16px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px solid var(--black); }
  .alt-tier-title { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 13px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--black); }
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
  .alt-label-term { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-soft); background: var(--panel); border: 1px solid var(--rule); padding: 2px 7px; white-space: nowrap; flex-shrink: 0; }
  .alt-label-row--ambitious .alt-label-term { background: var(--accent-bg); color: var(--red); border-color: rgba(230,57,70,0.2); }
  .alt-label-desc { font-size: 12px; color: var(--ink-ghost); font-weight: 300; line-height: 1.4; }
  .alt-card-title { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 22px; letter-spacing: 0.01em; text-transform: uppercase; color: var(--black); line-height: 1.1; }
  .alt-section { display: flex; flex-direction: column; gap: 4px; }
  .alt-section-label { font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-ghost); }
  .alt-section p { font-size: 13.5px; color: var(--ink-mid); line-height: 1.6; font-weight: 300; }
  .alt-section ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }
  .alt-section ul li { font-size: 13.5px; color: var(--ink-mid); line-height: 1.55; padding-left: 14px; position: relative; font-weight: 300; }
  .alt-section ul li::before { content: ''; position: absolute; left: 0; top: 8px; width: 4px; height: 4px; background: var(--rule); }
  .alt-tradeoff { display: flex; flex-direction: column; gap: 4px; border-left: 3px solid var(--ink-ghost); padding: 10px 14px; margin-top: auto; background: var(--panel); }
  .alt-tradeoff p { font-size: 13px; color: var(--ink-mid); line-height: 1.55; font-weight: 300; }
`;

// ── Assemble HTML ─────────────────────────────────────────────────────────────

const showcaseSrc = `output/PROCESS ARTIFACTS/08.showcases/${showcaseFile}`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${productName} — Design Deliverables</title>
  <style>${css}</style>
</head>
<body>

<div class="tab-bar">
  <span class="nav-brand">${productName}</span>
  <div class="tab-pill">
    ${featureBrief ? '<button class="nav-tab active" data-panel="feature-brief">Feature Brief</button>' : ''}
    <button class="nav-tab${featureBrief ? '' : ' active'}" data-panel="wireframe-showcase">Showcase</button>
    ${hasAlts ? '<button class="nav-tab" data-panel="alternatives">Alternatives</button>' : ''}
  </div>
</div>

${featureBrief ? `
<div id="feature-brief" class="panel active">
  <div class="brief-layout">
    <nav class="brief-sidenav" id="brief-sidenav"></nav>
    <div class="brief-wrap"><div class="brief" id="feature-brief-body"></div></div>
  </div>
</div>` : ''}

<div id="wireframe-showcase" class="panel${featureBrief ? '' : ' active'} panel--fullheight">
  <div class="panel-masthead">
    <h1>Wireframe Showcase</h1>
    <p>${productName} — interactive wireframes</p>
  </div>
  <iframe class="showcase-frame" src="${showcaseSrc}" title="Wireframe Showcase"></iframe>
</div>

${hasAlts ? `<div id="alternatives" class="panel"><div class="panel-masthead"><h1>Alternative Approaches</h1><p>${productName} — grounded and ambitious directions</p></div><div class="alt-wrap">${buildAltsHtml()}</div></div>` : ''}

${featureBrief ? `<script type="text/plain" id="md-feature-brief">\n${safeForScriptTag(featureBrief)}\n</script>` : ''}
<script>${runtimeJS}</script>
</body>
</html>`;

fs.writeFileSync(OUT_FILE, html, 'utf8');
console.log(`Written: ${path.relative(ROOT, OUT_FILE)}`);
console.log(`Size: ${(fs.statSync(OUT_FILE).size / 1024).toFixed(1)} KB`);
console.log(`Tabs: ${[featureBrief && 'Feature Brief', 'Showcase', hasAlts && 'Alternatives'].filter(Boolean).join(' + ')}`);

const { spawn } = require('child_process');
const opener = process.platform === 'win32' ? 'start' : process.platform === 'darwin' ? 'open' : 'xdg-open';
spawn(opener, [OUT_FILE], { detached: true, stdio: 'ignore' }).unref();

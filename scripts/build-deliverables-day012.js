#!/usr/bin/env node
/**
 * build-deliverables-day012.js
 * Generates output/020.26.03.22.VaultDay012-Deliverables.html
 *
 * Wires together:
 *   - Feature Brief  (017.26.03.22.VaultDay012-FeatureBrief.md)
 *   - Wireframe Showcase (002.VaultOnboarding-Day012-Draft01.html)
 *   - Case Study     (019.VaultOnboarding-Day012-CaseStudy.html)
 *
 * Usage: node scripts/build-deliverables-day012.js
 */

'use strict';

const fs   = require('fs');
const path = require('path');

const ROOT     = path.join(__dirname, '..');
const BRIEFS   = path.join(ROOT, 'output/PROCESS ARTIFACTS/07.briefs');
const OUT_FILE = path.join(ROOT, 'output/020.26.03.22.VaultDay012-Deliverables.html');

// ── Read source files ────────────────────────────────────────────────────

const featureBrief = fs.readFileSync(path.join(BRIEFS, '017.26.03.22.VaultDay012-FeatureBrief.md'), 'utf8');
const runtimeJS    = fs.readFileSync(path.join(__dirname, 'deliverables-runtime.js'), 'utf8');

// Content assessment is optional — include tab only if the file exists
const contentAssessmentFile = fs.readdirSync(BRIEFS).find(f => f.includes('VaultDay012-ContentAssessment'));
const contentAssessment     = contentAssessmentFile ? fs.readFileSync(path.join(BRIEFS, contentAssessmentFile), 'utf8') : null;
if (!contentAssessment) console.log('Notice: No content assessment found in 07.briefs/ — Content tab will be omitted.');

// Design assessment is optional — include tab only if the file exists
const designAssessmentFile = fs.readdirSync(BRIEFS).find(f => f.includes('VaultDay012-DesignAssessment'));
const designAssessment     = designAssessmentFile ? fs.readFileSync(path.join(BRIEFS, designAssessmentFile), 'utf8') : null;
if (!designAssessment) console.log('Notice: No design assessment found in 07.briefs/ — DQA tab will be omitted.');

// Design principles is optional — include tab only if the file exists
const designPrinciplesFile = fs.readdirSync(BRIEFS).find(f => f.includes('VaultDay012-DesignPrinciples'));
const designPrinciples     = designPrinciplesFile ? fs.readFileSync(path.join(BRIEFS, designPrinciplesFile), 'utf8') : null;
if (!designPrinciples) console.log('Notice: No design principles found in 07.briefs/ — Design Principles tab will be omitted.');

// Strategy context — same strategy doc as main pipeline (Day 0/1/2 is Alternative A of the same product)
const STRATEGY_DIR  = path.join(ROOT, 'output/PROCESS ARTIFACTS/04.strategy');
const strategyFile  = fs.readdirSync(STRATEGY_DIR).find(f => f.includes('VaultOnboarding-Strategy') && f.endsWith('.md'));
const strategyRaw   = strategyFile ? fs.readFileSync(path.join(STRATEGY_DIR, strategyFile), 'utf8') : null;
if (!strategyRaw) console.log('Notice: No strategy doc found in 04.strategy/ — Strategy tab will be omitted.');

function extractStrategyContext(src) {
  function section(heading) {
    const re = new RegExp(`(## ${heading}[\\s\\S]*?)(?=\\n## [^#]|$)`);
    const m = src.match(re);
    return m ? m[1].trim() : null;
  }
  const parts = ['# Strategy Context'];
  const useCase = section('The Use Case');
  const scope   = section('Scope');
  const cujs    = section('Critical User Journeys');
  if (useCase) parts.push(useCase);
  if (scope)   parts.push(scope);
  if (cujs)    parts.push(cujs);
  return parts.join('\n\n');
}

const strategyContext = strategyRaw ? extractStrategyContext(strategyRaw) : null;

// ── Helpers ──────────────────────────────────────────────────────────────

// Escape </script> in markdown content to prevent premature tag close
function safeForScriptTag(s) {
  return s.replace(/<\/script>/gi, '<\\/script>');
}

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
    padding-right: 24px; border-right: 1px solid var(--rule);
    flex-shrink: 0; white-space: nowrap;
  }
  .nav-tag {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800; font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase;
    color: var(--red); background: var(--accent-bg); border: 1px solid rgba(230,57,70,0.2);
    padding: 2px 9px; white-space: nowrap; flex-shrink: 0;
    display: flex; align-items: center; margin: 0 16px;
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

  /* Brief */
  .brief-wrap { max-width: 760px; margin: 0 auto; padding: 48px 24px 80px; }
  .brief-card { background: none; padding: 0; }

  /* Iframe */
  .showcase-frame { width: 100%; height: calc(100vh - var(--nav-h)); border: none; display: block; }

  /* Brief typography */
  .brief h1 { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: clamp(48px, 7vw, 88px); line-height: 0.9; letter-spacing: -0.01em; text-transform: uppercase; color: var(--black); margin-left: -3px; margin-bottom: 24px; }
  .brief h2 { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 28px; letter-spacing: 0.02em; text-transform: uppercase; color: var(--black); margin-top: 40px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid var(--rule); }
  .brief h3 { font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 20px; text-transform: uppercase; letter-spacing: 0.02em; margin-top: 28px; margin-bottom: 10px; color: var(--black); }
  .brief h4 { font-family: 'IBM Plex Sans', sans-serif; font-size: 10.5px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-soft); margin-top: 20px; margin-bottom: 6px; }
  .brief p  { color: var(--ink-mid); margin-bottom: 13px; line-height: 1.75; font-size: 14.5px; font-weight: 300; max-width: 640px; }
  .brief ul, .brief ol { margin: 0 0 14px 20px; }
  .brief li { margin-bottom: 6px; color: var(--ink-mid); font-size: 14px; line-height: 1.65; font-weight: 300; }
  .brief li ul, .brief li ol { margin-top: 5px; margin-bottom: 5px; }
  .brief blockquote { border-left: 3px solid var(--red); padding: 10px 18px; margin: 16px 0; background: var(--accent-bg); }
  .brief blockquote p { margin: 0; color: var(--ink-mid); font-style: italic; font-size: 14.5px; max-width: none; }
  .brief hr { border: none; border-top: 1px solid var(--rule); margin: 28px 0; }
  .brief code { font-family: 'IBM Plex Mono', monospace; font-size: 12.5px; background: var(--panel); padding: 1px 5px; color: var(--ink-mid); }
  .brief pre { background: #111111; padding: 16px 20px; margin: 16px 0; overflow-x: auto; }
  .brief pre code { background: none; color: #e2e8f0; padding: 0; font-size: 13px; line-height: 1.55; }
  .brief table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13.5px; }
  .brief th { text-align: left; padding: 8px 12px; background: var(--panel); border: 1px solid var(--rule); font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-soft); }
  .brief td { padding: 8px 12px; border: 1px solid var(--rule); vertical-align: top; color: var(--ink-mid); font-size: 14px; font-weight: 300; }
  .brief tr:nth-child(even) td { background: var(--panel); }
  .brief a { color: var(--black); text-decoration: underline; }
  .brief a:hover { color: var(--red); }
`;

// ── Assemble HTML ────────────────────────────────────────────────────────

const parts = [];

parts.push(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Vault Onboarding — Day 0/1/2 Alternative Deliverables</title>
  <style>${css}</style>
</head>
<body>

<div class="tab-bar">
  <span class="nav-brand">Vault Onboarding</span>
  <span class="nav-tag">Alt A — Day 0/1/2</span>
  <div class="tab-pill">
    <button class="nav-tab active" data-panel="feature-brief">Feature Brief</button>
    <button class="nav-tab" data-panel="wireframe-showcase">Showcase</button>
    <button class="nav-tab" data-panel="case-study-visual">Case Study</button>
    ${contentAssessment ? '<button class="nav-tab" data-panel="content-assessment">Content</button>' : ''}
    ${designAssessment ? '<button class="nav-tab" data-panel="design-assessment">DQA</button>' : ''}
    ${designPrinciples ? '<button class="nav-tab" data-panel="design-principles">Principles</button>' : ''}
    ${strategyContext ? '<button class="nav-tab" data-panel="strategy-context">Strategy</button>' : ''}
  </div>
</div>

<div id="feature-brief" class="panel active">
  <div class="brief-wrap"><div class="brief-card"><div class="brief" id="feature-brief-body"></div></div></div>
</div>
<div id="wireframe-showcase" class="panel">
  <iframe class="showcase-frame" src="PROCESS ARTIFACTS/08.showcases/002.VaultOnboarding-Day012-Draft01.html" title="Wireframe Showcase — Day 0/1/2"></iframe>
</div>
<div id="case-study-visual" class="panel">
  <iframe class="showcase-frame" src="PROCESS ARTIFACTS/08.showcases/019.VaultOnboarding-Day012-CaseStudy.html" title="Case Study — Day 0/1/2"></iframe>
</div>
${contentAssessment ? '<div id="content-assessment" class="panel"><div class="brief-wrap"><div class="brief-card"><div class="brief" id="content-assessment-body"></div></div></div></div>' : ''}
${designAssessment ? '<div id="design-assessment" class="panel"><div class="brief-wrap"><div class="brief-card"><div class="brief" id="design-assessment-body"></div></div></div></div>' : ''}
${designPrinciples ? '<div id="design-principles" class="panel"><div class="brief-wrap"><div class="brief-card"><div class="brief" id="design-principles-body"></div></div></div></div>' : ''}
${strategyContext ? '<div id="strategy-context" class="panel"><div class="brief-wrap"><div class="brief-card"><div class="brief" id="strategy-context-body"></div></div></div></div>' : ''}
`);

// Markdown content — stored as text/plain to avoid any JS parsing
parts.push(`<script type="text/plain" id="md-feature-brief">\n${safeForScriptTag(featureBrief)}\n</script>\n`);
if (contentAssessment) {
  parts.push(`<script type="text/plain" id="md-content-assessment">\n${safeForScriptTag(contentAssessment)}\n</script>\n`);
}
if (designAssessment) {
  parts.push(`<script type="text/plain" id="md-design-assessment">\n${safeForScriptTag(designAssessment)}\n</script>\n`);
}
if (designPrinciples) {
  parts.push(`<script type="text/plain" id="md-design-principles">\n${safeForScriptTag(designPrinciples)}\n</script>\n`);
}
if (strategyContext) {
  parts.push(`<script type="text/plain" id="md-strategy-context">\n${safeForScriptTag(strategyContext)}\n</script>\n`);
}

// Runtime JS
parts.push(`<script>\n${runtimeJS}\n</script>\n`);

parts.push(`</body>\n</html>\n`);

// ── Write output ─────────────────────────────────────────────────────────

fs.writeFileSync(OUT_FILE, parts.join('\n'), 'utf8');
console.log('Written:', path.relative(ROOT, OUT_FILE));
console.log('Size:', (fs.statSync(OUT_FILE).size / 1024).toFixed(1) + ' KB');

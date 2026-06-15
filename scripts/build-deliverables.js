#!/usr/bin/env node
/**
 * build-deliverables.js
 * Generates output/041.26.03.26.VaultOnboarding-Deliverables.html
 *
 * Usage: node scripts/build-deliverables.js
 */

'use strict';

const fs   = require('fs');
const path = require('path');

const ROOT       = path.join(__dirname, '..');
const BRIEFS     = path.join(ROOT, 'output/PROCESS ARTIFACTS/07.briefs');
const OUT_FILE   = path.join(ROOT, 'output/041.26.03.26.VaultOnboarding-Deliverables.html');
const FIGMA_TXT  = path.join(ROOT, 'output/039.26.03.26.VaultOnboarding-FigmaMakeBrief.txt');

// ── Read source files ────────────────────────────────────────────────────

const featureBrief   = fs.readFileSync(path.join(BRIEFS, '036.26.03.26.VaultOnboarding-FeatureBrief.md'), 'utf8');
const runtimeJS      = fs.readFileSync(path.join(__dirname, 'deliverables-runtime.js'), 'utf8');

// Figma Make Brief export is opt-in — pass --with-figma-brief to generate the .txt
const withFigmaBrief = process.argv.includes('--with-figma-brief');
const figmaBriefFile = fs.readdirSync(BRIEFS).find(f => f.includes('VaultOnboarding-FigmaMakeBrief') && f.endsWith('.md'));
const figmaBrief     = (withFigmaBrief && figmaBriefFile) ? fs.readFileSync(path.join(BRIEFS, figmaBriefFile), 'utf8') : null;
if (withFigmaBrief && !figmaBriefFile) console.log('Notice: --with-figma-brief passed but no FigmaMakeBrief.md found in 07.briefs/ — skipping txt export.');

// Research plan is optional — include tab only if the file exists
const researchPlanFile = fs.readdirSync(BRIEFS).find(f => f.includes('VaultOnboarding-ResearchPlan'));
const researchPlan     = researchPlanFile ? fs.readFileSync(path.join(BRIEFS, researchPlanFile), 'utf8') : null;
if (!researchPlan) console.log('Notice: No research plan found in 07.briefs/ — Research Plan tab will be omitted.');

// Content assessment is optional — include tab only if the file exists
const contentAssessmentFile = fs.readdirSync(BRIEFS).find(f => f.includes('VaultOnboarding-ContentAssessment'));
const contentAssessment     = contentAssessmentFile ? fs.readFileSync(path.join(BRIEFS, contentAssessmentFile), 'utf8') : null;
if (!contentAssessment) console.log('Notice: No content assessment found in 07.briefs/ — Content tab will be omitted.');

// Design assessment is optional — include tab only if the file exists
const designAssessmentFile = fs.readdirSync(BRIEFS).find(f => f.includes('VaultOnboarding-DesignAssessment'));
const designAssessment     = designAssessmentFile ? fs.readFileSync(path.join(BRIEFS, designAssessmentFile), 'utf8') : null;
if (!designAssessment) console.log('Notice: No design assessment found in 07.briefs/ — DQA tab will be omitted.');

// Design principles is optional — include tab only if the file exists
const designPrinciplesFile = fs.readdirSync(BRIEFS).find(f => f.includes('VaultOnboarding-DesignPrinciples'));
const designPrinciples     = designPrinciplesFile ? fs.readFileSync(path.join(BRIEFS, designPrinciplesFile), 'utf8') : null;
if (!designPrinciples) console.log('Notice: No design principles found in 07.briefs/ — Design Principles tab will be omitted.');

// Alternatives are optional — parsed inline from the solutions doc
const SOLUTIONS      = path.join(ROOT, 'output/PROCESS ARTIFACTS/05.solutions');
const solutionsFile  = fs.readdirSync(SOLUTIONS).filter(f => f.endsWith('-Solutions.md')).sort().pop();
const solutionsRaw   = solutionsFile ? fs.readFileSync(path.join(SOLUTIONS, solutionsFile), 'utf8') : null;

// Synthesis doc is optional — used for job story source quotes in "How This Works" tab
const SYNTHESIS      = path.join(ROOT, 'output/PROCESS ARTIFACTS/03.synthesis');
const synthesisFile  = fs.existsSync(SYNTHESIS) ? fs.readdirSync(SYNTHESIS).filter(f => f.endsWith('-Synthesis.md')).sort().pop() : null;
const synthesisRaw   = synthesisFile ? fs.readFileSync(path.join(SYNTHESIS, synthesisFile), 'utf8') : null;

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
  return { name: m[1].trim(), tier: field('Tier'), frame: field('Frame'), concept: field('Concept'),
    jobStories: field('How it satisfies the job stories'), difference: field('Key difference from recommended'),
    tradeoff: field('Tradeoff'), rating: field('Innovation rating') };
}

function escAlt(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function ratingColor(r) {
  const s = (r || '').toLowerCase();
  if (s.includes('transformative')) return '#111111';
  if (s.includes('innovative'))     return '#e63946';
  return '#888888';
}

function renderAltList(text) {
  if (!text) return '';
  const items = text.split(/\n/).map(l => l.trim()).filter(Boolean)
    .map(l => `<li>${escAlt(l.replace(/^[-–•]\s*/, '').replace(/^\d+\.\s*/, ''))}</li>`);
  return items.length ? `<ul>${items.join('')}</ul>` : '';
}

function altCard(alt, letter) {
  if (!alt) return '<div class="alt-card alt-card--empty"></div>';
  const color      = ratingColor(alt.rating);
  const isAmbitious = (alt.tier || '').toLowerCase().includes('ambitious');
  const jobList    = renderAltList(alt.jobStories);
  return `
    <div class="alt-card${isAmbitious ? ' alt-card--ambitious' : ''}">
      <div class="alt-card-meta">
        <span class="alt-card-label">Alternative ${escAlt(letter)}</span>
        ${alt.tier ? `<span class="alt-tier-badge${isAmbitious ? ' alt-tier-badge--ambitious' : ''}">${escAlt(alt.tier)}</span>` : ''}
      </div>
      <h2 class="alt-card-title">${escAlt(alt.name)}</h2>
      <div class="alt-pill" style="background:${color}18;color:${color};border-color:${color}35">${escAlt(alt.rating)}</div>
      <div class="alt-section"><div class="alt-section-label">Frame</div><p>${escAlt(alt.frame)}</p></div>
      <div class="alt-section"><div class="alt-section-label">Concept</div><p>${escAlt(alt.concept)}</p></div>
      ${jobList ? `<div class="alt-section"><div class="alt-section-label">Satisfies job stories</div>${jobList}</div>` : ''}
      <div class="alt-section"><div class="alt-section-label">Key difference from recommended</div><p>${escAlt(alt.difference)}</p></div>
      <div class="alt-tradeoff"><div class="alt-section-label">Tradeoff</div><p>${escAlt(alt.tradeoff)}</p></div>
    </div>`;
}

const alts = solutionsRaw ? ['A', 'B', 'C', 'D'].map(l => parseAlternative(l, solutionsRaw)) : [null,null,null,null];
const hasAlts = alts.some(Boolean);
if (!hasAlts) console.log('Notice: No alternatives found in solutions doc — Alternatives tab will be omitted.');

function buildAltsHtml() {
  const [altA, altB, altC, altD] = alts;
  const sections = [];
  if (altA || altB) sections.push(`
    <div class="alt-tier-section">
      <div class="alt-tier-header">
        <span class="alt-tier-title">Grounded</span>
        <span class="alt-tier-desc">Different conceptual frame — viable within existing product constraints</span>
      </div>
      <div class="alt-grid">${altCard(altA, 'A')}${altCard(altB, 'B')}</div>
    </div>`);
  if (altC || altD) sections.push(`
    <div class="alt-tier-section">
      <div class="alt-tier-header">
        <span class="alt-tier-title alt-tier-title--ambitious">Ambitious</span>
        <span class="alt-tier-desc">Fewer constraints — challenges PRD assumptions to reveal what's possible</span>
      </div>
      <div class="alt-grid">${altCard(altC, 'C')}${altCard(altD, 'D')}</div>
    </div>`);
  return sections.join('\n');
}

// ── "How This Works" tab ─────────────────────────────────────────────────

function parseSolutionJobStories(src) {
  if (!src) return [];
  const stories = [];
  const sections = src.split(/\n(?=## )/);
  for (const section of sections) {
    const jsMatch = section.match(/^## Job Story (\d+)\n> ([^\n]+)/);
    if (!jsMatch) continue;
    const num = jsMatch[1];
    const quote = jsMatch[2].trim();
    const personasMatch = section.match(/\*\*Personas affected\*\*: ([^\n]+)/);
    const cujMatch      = section.match(/\*\*CUJ it feeds\*\*: ([^\n]+)/);

    function getLensText(label) {
      const re = new RegExp('### ' + label + '\\n([\\s\\S]*?)(?=\\n### |$)');
      const m = section.match(re);
      return m ? m[1] : null;
    }
    function parseLens(text, name) {
      if (!text) return null;
      const ratingMatch   = text.match(/\*\*Rating\*\*: ([^\n]+)/);
      const tradeoffMatch = text.match(/\*\*Tradeoff\*\*: ([^\n]+(?:\n(?!\*\*)[^\n]+)*)/);
      const descLines = [];
      for (const line of text.split('\n')) {
        if (line.startsWith('**')) break;
        if (line.trim()) descLines.push(line.trim());
      }
      return {
        name,
        rating:   ratingMatch   ? ratingMatch[1].trim() : '',
        tradeoff: tradeoffMatch ? tradeoffMatch[1].trim().replace(/\n/g, ' ') : '',
        desc:     descLines.join(' ')
      };
    }

    const recText = getLensText('Recommended Direction');
    let recommendation = null;
    if (recText) {
      const chooseMatch   = recText.match(/\*\*Choose\*\*: ([^\n]+)/);
      const rationaleMatch = recText.match(/\*\*Rationale\*\*: ([^\n]+(?:\n(?!\*\*)[^\n]+)*)/);
      recommendation = {
        choose:   chooseMatch   ? chooseMatch[1].trim() : '',
        rationale: rationaleMatch ? rationaleMatch[1].trim().replace(/\n/g, ' ') : ''
      };
    }

    stories.push({
      num, quote,
      personas: personasMatch ? personasMatch[1].trim() : '',
      cuj:      cujMatch      ? cujMatch[1].trim()      : '',
      lens1: parseLens(getLensText('Lens 1: Conventional Solution'),  'Conventional'),
      lens2: parseLens(getLensText('Lens 2: AI/ML-Enabled Solution'), 'AI/ML-Enabled'),
      lens3: parseLens(getLensText('Lens 3: Step Eliminator'),        'Step Eliminator'),
      recommendation
    });
  }
  return stories;
}

function parseSynthesisJobSources(src) {
  if (!src) return [];
  const m = src.match(/## Job Stories\n\n\| Job Story \| Source \|\n\|[-\s|]+\|\n([\s\S]*?)(?=\n\n|\n##)/);
  if (!m) return [];
  return m[1].split('\n')
    .filter(l => l.trim().startsWith('|'))
    .map(row => {
      const cols = row.split('|').slice(1, -1).map(c => c.trim());
      return { story: cols[0] || '', source: cols[1] || '' };
    })
    .filter(r => r.story);
}

function parseStrategicRec(src) {
  if (!src) return '';
  const m = src.match(/## Strategic Recommendation\n\n([\s\S]*?)(?=\n## |$)/);
  return m ? m[1].trim() : '';
}

function parseRecommendationDefense(src) {
  if (!src) return null;
  const m = src.match(/## Recommendation Defense\n\n([\s\S]*?)(?=\n## |$)/);
  if (!m) return null;
  const body = m[1];

  const assumptionsMatch = body.match(/### What this recommendation assumes\n([\s\S]*?)(?=\n### |$)/);
  const assumptions = assumptionsMatch
    ? assumptionsMatch[1].trim().split('\n').filter(l => l.trim().startsWith('-')).map(l => l.trim().slice(1).trim())
    : [];

  const altMatch = body.match(/### Why not each alternative\??\n([\s\S]*?)(?=\n### |$)/);
  const alts = [];
  if (altMatch) {
    const altLines = altMatch[1].trim().split('\n').filter(l => l.trim().startsWith('**vs.'));
    altLines.forEach(l => {
      const am = l.match(/\*\*vs\. ([^:]+)\*\*:?\s*(.*)/);
      if (am) alts.push({ label: am[1].trim(), body: am[2].trim() });
    });
  }

  const groundingMatch = body.match(/### Research grounding\n([\s\S]*?)(?=\n### |$)/);
  const grounding = groundingMatch
    ? groundingMatch[1].trim().split('\n').filter(l => l.trim().startsWith('-')).map(l => {
        const gm = l.trim().slice(1).trim().match(/\*\*([^*]+)\*\*:\s*(.*)/);
        return gm ? { decision: gm[1].trim(), finding: gm[2].trim() } : { decision: '', finding: l.trim().slice(1).trim() };
      })
    : [];

  return { assumptions, alts, grounding };
}

function buildHtwHtml() {
  const jobStories   = parseSolutionJobStories(solutionsRaw);
  const synthSources = parseSynthesisJobSources(synthesisRaw);
  const strategicRec = parseStrategicRec(solutionsRaw);

  const stages = [
    { num: '01', name: 'PRD',
      desc: 'What we\'re building and why. Defines the problem space, requirements, constraints, and explicit non-goals. The agent reads it to understand what is in scope before touching any other artifact.',
      output: 'Validated requirements + constraints' },
    { num: '02', name: 'Research',
      desc: 'What users actually do. Behavioral patterns, verbatim quotes, and unmet needs from real sessions. Research is not summarized — it is indexed so the synthesis step can cite specific findings.',
      output: 'Behavioral patterns + direct quotes' },
    { num: '03', name: 'Synthesis',
      desc: 'Where PRD and research agree, where they conflict, and what research found that the PRD didn\'t anticipate. The job stories that frame the design opportunity emerge here — grounded in evidence, not assumption.',
      output: 'Job stories + validated / conflicting signals + gaps' },
    { num: '04', name: 'Strategy',
      desc: 'The design opportunity framed for this product\'s context. Which user segments to prioritize, which surface to use, and the design philosophy that should guide decisions downstream.',
      output: 'Strategic framing + persona priority' },
    { num: '05', name: 'Journey Map',
      desc: 'The experience sequence from the user\'s point of view — the moments where friction appears, where setup dependencies create backtrack risk, and where handoffs between surfaces occur.',
      output: 'Stage-by-stage experience map' },
    { num: '06', name: 'Solutions',
      desc: 'Each job story is explored through three innovation lenses: Conventional (incremental, within current constraints), AI/ML-Enabled (what becomes possible with behavioral inference), and Step Eliminator (what if we removed the problem entirely). A recommended direction is chosen with explicit rationale. Four alternative approaches challenge PRD assumptions. With --with-rigor: a Recommendation Defense section is required before PDR-001 — assumption inventory, per-alternative justification against the job stories, and research grounding.',
      output: 'Recommended direction + 4 alternatives (+ defense with --with-rigor)' },
    { num: 'PDR', name: 'Design Decision Records',
      desc: 'Four records commit the key choices before wireframing begins: Architecture (which UI pattern), Scenario (which user paths to design for), Journey Map (updated from solutions), WireframePlan (what to build and to what quality targets). Each PDR is a gate.',
      output: 'Committed architecture + wireframe plan' },
    { num: 'WF', name: 'Wireframes',
      desc: 'Screens built to the wireframe plan in Storybook, then compiled into a single-file interactive showcase. Alternative approaches get their own screens alongside the recommended direction.',
      output: 'Interactive showcase + alternative mocks' }
  ];

  const stagesHtml = stages.map(s => `
    <div class="htw-stage">
      <div class="htw-stage-num">${escAlt(s.num)}</div>
      <div class="htw-stage-body">
        <div class="htw-stage-name">${escAlt(s.name)}</div>
        <div class="htw-stage-desc">${escAlt(s.desc)}</div>
        <span class="htw-stage-output">${escAlt(s.output)}</span>
      </div>
    </div>`).join('');

  let jsHtml = '';
  if (jobStories.length) {
    jsHtml = jobStories.map((js, i) => {
      const synthSource = (synthSources[i] && synthSources[i].source) ? synthSources[i].source : '';

      function lensCard(lens, lensNum) {
        if (!lens) return `<div class="htw-lens-card"><div class="htw-lens-label">Lens ${lensNum}</div><div class="htw-lens-name htw-lens-name--empty">—</div></div>`;
        const color = ratingColor(lens.rating);
        return `
          <div class="htw-lens-card">
            <div>
              <div class="htw-lens-label">Lens ${lensNum}</div>
              <div class="htw-lens-name">${escAlt(lens.name)}</div>
            </div>
            ${lens.rating ? `<div class="htw-lens-rating" style="background:${color}12;color:${color};border-color:${color}30">${escAlt(lens.rating)}</div>` : ''}
            ${lens.desc ? `<div class="htw-lens-desc">${escAlt(lens.desc)}</div>` : ''}
            ${lens.tradeoff ? `<div class="htw-lens-tradeoff"><div class="htw-lens-tradeoff-label">Tradeoff</div>${escAlt(lens.tradeoff)}</div>` : ''}
          </div>`;
      }

      const recHtml = js.recommendation ? `
        <div class="htw-rec">
          <div class="htw-rec-badge">Recommended</div>
          <div class="htw-rec-body">
            <div class="htw-rec-choose">${escAlt(js.recommendation.choose)}</div>
            ${js.recommendation.rationale ? `<div class="htw-rec-rationale">${escAlt(js.recommendation.rationale)}</div>` : ''}
          </div>
        </div>` : '';

      return `
        <div class="htw-js-card" data-htw-section="Job Story ${escAlt(js.num)}">
          <div class="htw-js-header">
            <div class="htw-js-num">Job Story ${escAlt(js.num)}</div>
            <div class="htw-js-quote">${escAlt(js.quote)}</div>
            ${synthSource ? `<div class="htw-js-source">${escAlt(synthSource)}</div>` : ''}
          </div>
          <div class="htw-lens-grid">
            ${lensCard(js.lens1, 1)}
            ${lensCard(js.lens2, 2)}
            ${lensCard(js.lens3, 3)}
          </div>
          ${recHtml}
        </div>`;
    }).join('');
  }

  let strategicHtml = '';
  if (strategicRec) {
    const recFormatted = escAlt(strategicRec)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .split('\n\n').map(p => p.trim()).filter(Boolean)
      .map(p => `<p>${p}</p>`).join('');
    strategicHtml = `
      <div class="htw-strategic">
        <div class="htw-strategic-label">Strategic Recommendation</div>
        <div class="htw-strategic-body">${recFormatted}</div>
      </div>`;
  }

  const defense = parseRecommendationDefense(solutionsRaw);
  let defenseHtml = '';
  if (defense) {
    const assumptionsHtml = defense.assumptions.length
      ? `<div class="htw-assumption-list">${defense.assumptions.map(a => `<div class="htw-assumption">${escAlt(a)}</div>`).join('')}</div>`
      : '';
    const altsHtml = defense.alts.length
      ? `<div class="htw-alt-list">${defense.alts.map(a => `
          <div class="htw-alt-row">
            <div class="htw-alt-row-label">${escAlt(a.label)}</div>
            <div class="htw-alt-row-body">${escAlt(a.body)}</div>
          </div>`).join('')}</div>`
      : '';
    const groundingHtml = defense.grounding.length
      ? `<div class="htw-grounding-list">${defense.grounding.map(g => `
          <div class="htw-grounding-row">
            <div class="htw-grounding-decision">${escAlt(g.decision)}</div>
            <div class="htw-grounding-finding">${escAlt(g.finding)}</div>
          </div>`).join('')}</div>`
      : '';

    defenseHtml = `
      <div class="htw-defense">
        <div class="htw-defense-header">
          <div class="htw-defense-label">Recommendation Defense</div>
          <span class="htw-defense-flag">--with-rigor</span>
        </div>
        <div class="htw-defense-sections">
          ${assumptionsHtml ? `<div><div class="htw-defense-section-title">What this recommendation assumes</div>${assumptionsHtml}</div>` : ''}
          ${altsHtml ? `<div><div class="htw-defense-section-title">Why not each alternative?</div>${altsHtml}</div>` : ''}
          ${groundingHtml ? `<div><div class="htw-defense-section-title">Research grounding</div>${groundingHtml}</div>` : ''}
        </div>
      </div>`;
  }

  return `
    <div class="brief-layout">
      <nav class="brief-sidenav" id="htw-sidenav"></nav>
      <div class="brief-wrap">
        <div style="max-width:860px;">

          <div data-htw-section="How the Pipeline Works" style="margin-bottom:64px;">
            <div class="htw-section-head">
              <div class="htw-section-title">How the pipeline works</div>
              <div class="htw-section-desc">Eight stages turn a PRD and research study into a committed design. Each stage produces a specific artifact that the next stage depends on.</div>
            </div>
            <div class="htw-pipeline">${stagesHtml}</div>
          </div>

          ${jobStories.length ? `
          <div class="htw-section-head" style="margin-bottom:40px;">
            <div class="htw-section-title">The evidence for this run</div>
            <div class="htw-section-desc">${jobStories.length} job ${jobStories.length === 1 ? 'story' : 'stories'} surfaced from synthesis. Each was explored through three innovation lenses before a direction was chosen.</div>
          </div>
          <div class="htw-js-list">${jsHtml}</div>
          ${strategicHtml ? `<div data-htw-section="Strategic Rec.">${strategicHtml}</div>` : ''}
          ${defenseHtml ? `<div data-htw-section="Rec. Defense">${defenseHtml}</div>` : ''}
          ` : ''}

        </div>
      </div>
    </div>`;
}

// ── Write Figma Make Brief as plain text (opt-in: --with-figma-brief) ───────

if (figmaBrief) {
  fs.writeFileSync(FIGMA_TXT, figmaBrief, 'utf8');
  console.log('Written:', path.relative(ROOT, FIGMA_TXT));
}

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

  /* Tab bar */
  .tab-bar {
    position: sticky;
    top: 0; z-index: 100;
    background: var(--white);
    border-bottom: 1px solid var(--rule);
    display: flex;
    align-items: stretch;
    padding: 0 48px;
    height: var(--nav-h);
  }
  .nav-brand {
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800;
    font-size: 13px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--black);
    display: flex;
    align-items: center;
    padding-right: 32px;
    border-right: 1px solid var(--rule);
    flex-shrink: 0;
    white-space: nowrap;
  }
  .tab-pill {
    display: flex;
    align-items: stretch;
    background: none;
    border: none;
    border-radius: 0;
    padding: 0;
    box-shadow: none;
    gap: 0;
  }
  .nav-tab {
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    cursor: pointer;
    padding: 0 20px;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--ink-soft);
    transition: color 0.15s, border-color 0.15s;
    white-space: nowrap;
    flex-shrink: 0;
    user-select: none;
  }
  .nav-tab:hover { color: var(--black); }
  .nav-tab.active { color: var(--red); border-bottom-color: var(--red); font-weight: 600; }

  /* Panels */
  .panel { display: none; }
  .panel.active { display: block; }

  /* Brief layout */
  .brief-wrap {
    flex: 1;
    min-width: 0;
    padding: 48px 64px 100px;
  }
  .brief {
    display: flex;
    flex-direction: column;
    gap: 0;
    max-width: 740px;
  }

  /* Masthead */
  .brief-masthead {
    padding-bottom: 48px;
    border-bottom: 1px solid var(--rule);
    background: none;
    border-radius: 0;
    box-shadow: none;
  }

  /* Section card — one per ## heading */
  .brief-section-card {
    padding: 48px 0;
    border-bottom: 1px solid var(--rule);
    background: none;
    border-radius: 0;
    box-shadow: none;
  }
  .brief-section-card:last-child { border-bottom: none; }

  /* Feature blocks — one per ### heading within a section */
  .feature-list {
    display: flex;
    flex-direction: column;
    gap: 0;
    margin-top: 24px;
  }
  .feature-block {
    background: none;
    border: none;
    border-radius: 0;
    padding: 28px 0;
    border-top: 1px solid var(--rule);
  }
  .feature-block:first-child { border-top: none; padding-top: 0; }

  /* Iframe */
  .showcase-frame {
    width: 100%;
    height: calc(100vh - var(--nav-h));
    border: none;
    display: block;
  }

  /* Typography */
  .brief h1 { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: clamp(48px, 7vw, 88px); line-height: 0.9; letter-spacing: -0.01em; text-transform: uppercase; color: var(--black); margin-left: -3px; margin-bottom: 24px; }
  .brief h2 { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 28px; letter-spacing: 0.02em; text-transform: uppercase; color: var(--black); margin-top: 0; margin-bottom: 20px; }
  .brief h3 { font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 20px; text-transform: uppercase; letter-spacing: 0.02em; margin-top: 0; margin-bottom: 10px; color: var(--black); }
  .brief h4 { font-family: 'IBM Plex Sans', sans-serif; font-size: 10.5px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-soft); margin-top: 20px; margin-bottom: 6px; }
  .brief p  { color: var(--ink-mid); margin-bottom: 13px; line-height: 1.75; font-size: 14.5px; font-weight: 300; max-width: 640px; }
  .brief ul, .brief ol { margin: 0 0 14px 20px; }
  .brief li { margin-bottom: 6px; color: var(--ink-mid); font-size: 14px; line-height: 1.65; font-weight: 300; }
  .brief li ul, .brief li ol { margin-top: 5px; margin-bottom: 5px; }
  .brief blockquote {
    border-left: 3px solid var(--red);
    padding: 10px 18px;
    margin: 16px 0;
    background: var(--accent-bg);
    border-radius: 0;
  }
  .brief blockquote p { margin: 0; color: var(--ink-mid); font-style: italic; font-size: 14.5px; max-width: none; }
  .brief hr { border: none; border-top: 1px solid var(--rule); margin: 28px 0; }
  .brief code {
    font-family: 'IBM Plex Mono', 'Fira Code', monospace;
    font-size: 12.5px;
    background: var(--panel);
    padding: 1px 5px;
    border-radius: 0;
    color: var(--ink-mid);
  }
  .brief pre { background: #111111; border-radius: 0; padding: 16px 20px; margin: 16px 0; overflow-x: auto; }
  .brief pre code { background: none; color: #e2e8f0; padding: 0; font-size: 13px; line-height: 1.55; }
  .brief table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13.5px; }
  .brief th { text-align: left; padding: 8px 12px; background: var(--panel); border: 1px solid var(--rule); font-family: 'IBM Plex Sans', sans-serif; font-weight: 600; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-soft); }
  .brief td { padding: 8px 12px; border: 1px solid var(--rule); vertical-align: top; color: var(--ink-mid); font-size: 14px; font-weight: 300; }
  .brief tr:nth-child(even) td { background: var(--panel); }
  .brief a { color: var(--black); text-decoration: underline; }
  .brief a:hover { color: var(--red); }

  /* Brief sidebar layout */
  .brief-layout {
    display: flex;
    align-items: flex-start;
  }
  .brief-sidenav {
    width: 196px;
    flex-shrink: 0;
    position: sticky;
    top: var(--nav-h);
    height: calc(100vh - var(--nav-h));
    overflow-y: auto;
    padding: 36px 0 32px 48px;
    border-right: 1px solid var(--rule);
  }
  .brief-nav-label {
    display: block;
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 800;
    font-size: 10px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--ink-ghost);
    padding-bottom: 10px;
    margin-bottom: 8px;
    border-bottom: 1px solid var(--rule);
  }
  .brief-nav-item {
    display: block;
    width: 100%;
    text-align: left;
    background: none;
    border: none;
    cursor: pointer;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-soft);
    padding: 7px 0;
    border-radius: 0;
    line-height: 1.4;
    transition: color 0.15s;
  }
  .brief-nav-item:hover { color: var(--black); background: none; }
  .brief-nav-item.active { color: var(--red); font-weight: 600; background: none; }
  .brief-sidenav { counter-reset: brief-nav-n; }
  .brief-nav-item::before { counter-increment: brief-nav-n; content: counter(brief-nav-n) '.'; font-size: 9px; font-weight: 700; color: var(--ink-ghost); margin-right: 5px; }
  .brief-layout .brief-wrap { max-width: none; margin: 0; }
  .brief-layout .brief { max-width: 740px; }

  /* Alternatives */
  .alt-wrap { padding: 48px 64px 80px; }
  .alt-tier-section { margin-bottom: 48px; }
  .alt-tier-header { display: flex; align-items: baseline; gap: 16px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px solid var(--black); }
  .alt-tier-title { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 13px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--black); }
  .alt-tier-title--ambitious { color: var(--red); }
  .alt-tier-desc { font-size: 13px; color: var(--ink-soft); font-weight: 300; }
  .alt-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: var(--rule); border: 1px solid var(--rule); }
  @media (max-width: 740px) { .alt-grid { grid-template-columns: 1fr; } }
  .alt-card { background: var(--white); padding: 28px; display: flex; flex-direction: column; gap: 16px; }
  .alt-card--ambitious { background: var(--panel); }
  .alt-card--empty { min-height: 100px; opacity: 0; pointer-events: none; }
  .alt-card-meta { display: flex; align-items: center; gap: 10px; }
  .alt-card-label { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--ink-ghost); }
  .alt-tier-badge { font-family: 'IBM Plex Sans', sans-serif; font-size: 10px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; padding: 2px 7px; border-radius: 0; background: var(--panel); color: var(--ink-soft); border: 1px solid var(--rule); }
  .alt-tier-badge--ambitious { background: var(--accent-bg); color: var(--red); border-color: rgba(230,57,70,0.2); }
  .alt-card-title { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 22px; letter-spacing: 0.01em; text-transform: uppercase; color: var(--black); line-height: 1.1; }
  .alt-pill { display: inline-flex; align-items: center; font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; padding: 3px 8px; border-radius: 0; border: 1px solid; align-self: flex-start; }
  .alt-section { display: flex; flex-direction: column; gap: 4px; }
  .alt-section-label { font-family: 'IBM Plex Sans', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-ghost); }
  .alt-section p { font-size: 13.5px; color: var(--ink-mid); line-height: 1.6; font-weight: 300; }
  .alt-section ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 4px; }
  .alt-section ul li { font-size: 13.5px; color: var(--ink-mid); line-height: 1.55; padding-left: 14px; position: relative; font-weight: 300; }
  .alt-section ul li::before { content: ''; position: absolute; left: 0; top: 8px; width: 4px; height: 4px; border-radius: 0; background: var(--rule); }
  .alt-tradeoff { display: flex; flex-direction: column; gap: 4px; border-left: 3px solid var(--ink-ghost); padding: 10px 14px; margin-top: auto; background: var(--panel); border-radius: 0; }
  .alt-tradeoff p { font-size: 13px; color: var(--ink-mid); line-height: 1.55; font-weight: 300; }

  /* How This Works tab */
  .htw-wrap { padding: 48px 64px 80px; }
  .htw-section-head { margin-bottom: 32px; padding-bottom: 14px; border-bottom: 2px solid var(--black); display: flex; align-items: baseline; gap: 24px; }
  .htw-section-title { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 13px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--black); flex-shrink: 0; }
  .htw-section-desc { font-size: 13px; color: var(--ink-soft); font-weight: 300; }

  /* Pipeline stage list */
  .htw-pipeline { display: flex; flex-direction: column; gap: 0; }
  .htw-stage { display: flex; gap: 28px; padding: 24px 0; border-bottom: 1px solid var(--rule); align-items: flex-start; }
  .htw-stage:first-child { border-top: 1px solid var(--rule); }
  .htw-stage-num { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 32px; line-height: 1; color: var(--ink-ghost); width: 52px; flex-shrink: 0; padding-top: 3px; }
  .htw-stage-name { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 17px; letter-spacing: 0.04em; text-transform: uppercase; color: var(--black); margin-bottom: 5px; }
  .htw-stage-desc { font-size: 13.5px; color: var(--ink-mid); line-height: 1.7; font-weight: 300; max-width: 620px; margin-bottom: 8px; }
  .htw-stage-output { display: inline-block; font-family: 'IBM Plex Sans', sans-serif; font-size: 10px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; padding: 3px 8px; background: var(--panel); border: 1px solid var(--rule); color: var(--ink-soft); }

  /* Job story list */
  .htw-js-list { display: flex; flex-direction: column; gap: 56px; }
  .htw-js-card { }
  .htw-js-num { font-family: 'IBM Plex Sans', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ink-ghost); margin-bottom: 8px; }
  .htw-js-quote { font-size: 15.5px; font-weight: 300; font-style: italic; color: var(--black); line-height: 1.65; border-left: 3px solid var(--red); padding: 12px 20px; background: var(--accent-bg); margin-bottom: 10px; }
  .htw-js-source { font-size: 12px; color: var(--ink-soft); font-weight: 400; margin-bottom: 20px; }

  /* Lens grid */
  .htw-lens-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1px; background: var(--rule); border: 1px solid var(--rule); margin-bottom: 4px; }
  @media (max-width: 740px) { .htw-lens-grid { grid-template-columns: 1fr; } }
  .htw-lens-card { background: var(--white); padding: 20px; display: flex; flex-direction: column; gap: 10px; }
  .htw-lens-label { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-ghost); }
  .htw-lens-name { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 15px; text-transform: uppercase; color: var(--black); line-height: 1.1; }
  .htw-lens-name--empty { color: var(--ink-ghost); }
  .htw-lens-rating { display: inline-flex; align-items: center; font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; padding: 2px 7px; border: 1px solid; align-self: flex-start; }
  .htw-lens-desc { font-size: 13px; color: var(--ink-mid); line-height: 1.6; font-weight: 300; }
  .htw-lens-tradeoff { font-size: 12px; color: var(--ink-soft); line-height: 1.55; font-weight: 300; border-left: 2px solid var(--rule); padding: 8px 10px; margin-top: auto; background: var(--panel); }
  .htw-lens-tradeoff-label { font-size: 9px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-ghost); margin-bottom: 3px; }

  /* Recommended direction */
  .htw-rec { border: 1px solid var(--black); padding: 18px 22px; display: flex; gap: 18px; align-items: flex-start; }
  .htw-rec-badge { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--white); background: var(--black); padding: 4px 9px; flex-shrink: 0; margin-top: 2px; }
  .htw-rec-choose { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 15px; text-transform: uppercase; color: var(--black); margin-bottom: 6px; }
  .htw-rec-rationale { font-size: 13px; color: var(--ink-mid); line-height: 1.65; font-weight: 300; }

  /* Strategic recommendation */
  .htw-strategic { margin-top: 64px; padding-top: 40px; border-top: 2px solid var(--black); }
  .htw-strategic-label { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 13px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--red); margin-bottom: 16px; }
  .htw-strategic-body p { font-size: 15px; color: var(--ink-mid); line-height: 1.8; font-weight: 300; max-width: 720px; margin-bottom: 16px; }
  .htw-strategic-body strong { font-weight: 600; color: var(--black); }

  /* Recommendation defense */
  .htw-defense { margin-top: 64px; padding-top: 40px; border-top: 2px solid var(--black); }
  .htw-defense-header { display: flex; align-items: center; gap: 14px; margin-bottom: 32px; }
  .htw-defense-label { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 13px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--black); }
  .htw-defense-flag { font-family: 'IBM Plex Sans', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; padding: 3px 8px; background: var(--black); color: var(--white); border: 1px solid var(--black); }
  .htw-defense-sections { display: flex; flex-direction: column; gap: 32px; }
  .htw-defense-section-title { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--ink-ghost); margin-bottom: 12px; }
  .htw-assumption-list { display: flex; flex-direction: column; gap: 8px; }
  .htw-assumption { font-size: 13.5px; color: var(--ink-mid); line-height: 1.65; font-weight: 300; padding-left: 14px; position: relative; }
  .htw-assumption::before { content: ''; position: absolute; left: 0; top: 9px; width: 5px; height: 1px; background: var(--ink-ghost); }
  .htw-alt-list { display: flex; flex-direction: column; gap: 1px; background: var(--rule); border: 1px solid var(--rule); }
  .htw-alt-row { background: var(--white); padding: 14px 18px; display: flex; gap: 16px; align-items: flex-start; }
  .htw-alt-row-label { font-family: 'Barlow Condensed', sans-serif; font-weight: 800; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ink-soft); flex-shrink: 0; width: 80px; padding-top: 2px; }
  .htw-alt-row-body { font-size: 13.5px; color: var(--ink-mid); line-height: 1.6; font-weight: 300; }
  .htw-grounding-list { display: flex; flex-direction: column; gap: 1px; background: var(--rule); border: 1px solid var(--rule); }
  .htw-grounding-row { background: var(--white); padding: 14px 18px; display: flex; gap: 16px; align-items: flex-start; }
  .htw-grounding-decision { font-family: 'IBM Plex Sans', sans-serif; font-size: 11px; font-weight: 600; color: var(--black); flex-shrink: 0; width: 200px; line-height: 1.5; padding-top: 1px; }
  .htw-grounding-finding { font-size: 13px; color: var(--ink-mid); line-height: 1.6; font-weight: 300; font-style: italic; }
`;

// ── Assemble HTML ────────────────────────────────────────────────────────

const parts = [];

parts.push(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Vault Onboarding — Design Deliverables</title>
  <style>${css}</style>
</head>
<body>

<div class="tab-bar">
  <span class="nav-brand">Vault Onboarding</span>
  <div class="tab-pill">
    <button class="nav-tab active" data-panel="feature-brief">Feature Brief</button>
    <button class="nav-tab" data-panel="wireframe-showcase">Showcase</button>
    ${hasAlts ? '<button class="nav-tab" data-panel="alternatives">Alternatives</button>' : ''}
    <button class="nav-tab" data-panel="how-this-works">How This Works</button>
    ${contentAssessment ? '<button class="nav-tab" data-panel="content-assessment">Content</button>' : ''}
    ${designAssessment ? '<button class="nav-tab" data-panel="design-assessment">DQA</button>' : ''}
    ${designPrinciples ? '<button class="nav-tab" data-panel="design-principles">Principles</button>' : ''}
    ${researchPlan ? '<button class="nav-tab" data-panel="research-plan">Research Plan</button>' : ''}
  </div>
</div>

<div id="feature-brief" class="panel active">
  <div class="brief-layout">
    <nav class="brief-sidenav" id="brief-sidenav"></nav>
    <div class="brief-wrap"><div class="brief" id="feature-brief-body"></div></div>
  </div>
</div>
<div id="wireframe-showcase" class="panel">
  <iframe class="showcase-frame" src="PROCESS ARTIFACTS/08.showcases/040.VaultOnboarding-Wireframes.html" title="Wireframe Showcase"></iframe>
</div>
${hasAlts ? `<div id="alternatives" class="panel"><div class="alt-wrap">${buildAltsHtml()}</div></div>` : ''}
<div id="how-this-works" class="panel">${buildHtwHtml()}</div>
${contentAssessment ? '<div id="content-assessment" class="panel"><div class="brief-wrap"><div class="brief" id="content-assessment-body"></div></div></div>' : ''}
${designAssessment ? '<div id="design-assessment" class="panel"><div class="brief-wrap"><div class="brief" id="design-assessment-body"></div></div></div>' : ''}
${designPrinciples ? '<div id="design-principles" class="panel"><div class="brief-wrap"><div class="brief" id="design-principles-body"></div></div></div>' : ''}
${researchPlan ? '<div id="research-plan" class="panel"><div class="brief-wrap"><div class="brief" id="research-plan-body"></div></div></div>' : ''}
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
if (researchPlan) {
  parts.push(`<script type="text/plain" id="md-research-plan">\n${safeForScriptTag(researchPlan)}\n</script>\n`);
}

// Runtime JS
parts.push(`<script>\n${runtimeJS}\n</script>\n`);

parts.push(`</body>\n</html>\n`);

// ── Write output ─────────────────────────────────────────────────────────

fs.writeFileSync(OUT_FILE, parts.join('\n'), 'utf8');
console.log('Written:', path.relative(ROOT, OUT_FILE));
console.log('Size:', (fs.statSync(OUT_FILE).size / 1024).toFixed(1) + ' KB');

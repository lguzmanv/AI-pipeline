import { useState, useEffect, useCallback, type CSSProperties } from 'react';
import type { CaseStudyConfig, CaseStudySlide, CaseStudySectionDef, CaseStudyBodyItem } from './types';

/* ================================================================
 * TOKENS
 * ================================================================ */
const T = {
  serif: "'Instrument Serif', Georgia, serif",
  mono:  "'DM Mono', 'SF Mono', monospace",
  sans:  "'DM Sans', -apple-system, sans-serif",

  chrome:       '#3c3c3c',
  chromeBar:    '#404040',
  chromeBorder: '#2a2a2a',

  text:    '#0f172a',
  textSub: '#334155',
  textMut: '#7a8599',

  bg:          '#ffffff',
  bgSubtle:    '#f4f6f9',
  borderFaint: '#e8ecf0',
} as const;

const SECTION_ACCENTS = [
  '#1a56db', // Background
  '#1a56db', // Users & Pain Points
  '#b45309', // Product Challenges
  '#047857', // Solutions
  '#6d28d9', // Decisions & Tradeoffs
  '#b45309', // Suggested Follow-ups
  '#1a56db', // Suggested Metrics
];

/* ================================================================
 * FLAT SLIDE MODEL
 * ================================================================ */
type FlatSlide =
  | { kind: 'title';          globalIndex: number }
  | { kind: 'section-header'; globalIndex: number; sectionIndex: number; section: CaseStudySectionDef; slideCount: number }
  | { kind: 'content';        globalIndex: number; sectionIndex: number; section: CaseStudySectionDef; slide: CaseStudySlide }
  | { kind: 'decision';       globalIndex: number; sectionIndex: number; section: CaseStudySectionDef; slide: CaseStudySlide };

function buildFlatSlides(config: CaseStudyConfig): FlatSlide[] {
  const flat: FlatSlide[] = [];
  let g = 0;

  flat.push({ kind: 'title', globalIndex: g++ });

  config.sections.forEach((section, si) => {
    flat.push({
      kind: 'section-header',
      globalIndex: g++,
      sectionIndex: si,
      section,
      slideCount: section.slides.length,
    });

    section.slides.forEach(slide => {
      const isDecision = slide.body.length > 0 && slide.body[0].type === 'decision';
      flat.push({
        kind: isDecision ? 'decision' : 'content',
        globalIndex: g++,
        sectionIndex: si,
        section,
        slide,
      });
    });
  });

  return flat;
}

/* ================================================================
 * BODY ITEM RENDERER
 * ================================================================ */
function BodyItem({ item, accent }: { item: CaseStudyBodyItem; accent: string }) {
  switch (item.type) {

    case 'text':
      return (
        <p style={{ fontSize: 'clamp(9px, 1.15vw, 13px)', color: T.textSub, fontWeight: 300, lineHeight: 1.55, margin: '0 0 0.65rem' }}>
          {item.content}
        </p>
      );

    case 'bullets':
      return (
        <ul style={{ margin: '0 0 0.65rem', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {item.items.map((b, i) => {
            const isBold = typeof b === 'object';
            return (
              <li key={i} style={{ display: 'flex', gap: '0.55rem', fontSize: 'clamp(9px, 1.1vw, 13px)', color: T.textSub, fontWeight: 300, lineHeight: 1.5 }}>
                <span style={{ color: accent, flexShrink: 0, marginTop: '0.2em' }}>·</span>
                <span>
                  {isBold
                    ? <><strong style={{ color: T.text, fontWeight: 600 }}>{b.bold}</strong>{' '}{b.rest}</>
                    : b as string}
                </span>
              </li>
            );
          })}
        </ul>
      );

    case 'quote':
      return (
        <blockquote style={{
          margin: '0 0 0.65rem',
          padding: '0.55rem 0.85rem',
          borderLeft: `2px solid ${accent}`,
          background: T.bgSubtle,
          borderRadius: '0 4px 4px 0',
        }}>
          <p style={{ fontSize: 'clamp(8px, 1vw, 12px)', color: T.text, fontStyle: 'italic', fontWeight: 300, margin: '0 0 0.25rem', lineHeight: 1.5 }}>
            "{item.text}"
          </p>
          <cite style={{ fontFamily: T.mono, fontSize: 'clamp(6px, 0.72vw, 8px)', color: T.textMut, fontStyle: 'normal', letterSpacing: '0.06em' }}>
            — {item.attribution}
          </cite>
        </blockquote>
      );

    case 'stories':
      return (
        <div style={{ margin: '0 0 0.65rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          {item.items.map((story, i) => (
            <div key={i} style={{
              padding: '0.45rem 0.7rem',
              background: T.bgSubtle,
              borderLeft: `2px solid ${accent}`,
              fontSize: 'clamp(8px, 0.95vw, 11px)',
              color: T.textSub,
              fontStyle: 'italic',
              fontWeight: 300,
              lineHeight: 1.5,
            }}>
              {story}
            </div>
          ))}
        </div>
      );

    case 'subsection':
      return (
        <div style={{ margin: '0 0 0.65rem' }}>
          <p style={{
            fontFamily: T.mono,
            fontSize: 'clamp(6px, 0.72vw, 8px)',
            color: accent,
            textTransform: 'uppercase',
            letterSpacing: '0.15em',
            fontWeight: 600,
            margin: '0 0 0.3rem',
          }}>
            {item.title}
          </p>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {item.items.map((it, i) => (
              <li key={i} style={{ display: 'flex', gap: '0.55rem', fontSize: 'clamp(8px, 0.95vw, 11px)', color: T.textSub, fontWeight: 300, lineHeight: 1.45 }}>
                <span style={{ color: accent, flexShrink: 0 }}>·</span>
                <span>{it}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    case 'table':
      return (
        <div style={{ margin: '0 0 0.65rem' }}>
          {item.rows.map((row, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '0.4rem', padding: '0.3rem 0', borderBottom: `1px solid ${T.borderFaint}` }}>
              <span style={{ fontFamily: T.mono, fontSize: 'clamp(6px, 0.72vw, 8px)', color: T.textMut, letterSpacing: '0.04em' }}>{row.label}</span>
              <span style={{ fontSize: 'clamp(8px, 0.95vw, 11px)', color: T.textSub, fontWeight: 300 }}>{row.value}</span>
            </div>
          ))}
        </div>
      );

    default:
      return null;
  }
}

/* ================================================================
 * SLIDE: TITLE
 * ================================================================ */
function TitleSlide({ config }: { config: CaseStudyConfig }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
      <div style={{
        flex: '0 0 55%',
        background: '#1a56db',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: '6% 8% 5%',
      }}>
        <div style={{
          fontFamily: T.mono,
          fontSize: 'clamp(7px, 0.85vw, 10px)',
          color: 'rgba(255,255,255,0.6)',
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          marginBottom: '3%',
        }}>
          Design Case Study
        </div>
        <h1 style={{
          fontFamily: T.serif,
          fontSize: 'clamp(18px, 2.9vw, 34px)',
          color: '#fff',
          fontWeight: 400,
          lineHeight: 1.2,
          margin: 0,
        }}>
          {config.title}
        </h1>
      </div>
      <div style={{
        flex: 1,
        background: '#fff',
        display: 'flex',
        alignItems: 'center',
        padding: '0 8%',
        gap: '4%',
      }}>
        <p style={{
          flex: 1,
          fontSize: 'clamp(9px, 1.2vw, 14px)',
          color: '#64748b',
          fontWeight: 300,
          lineHeight: 1.6,
          margin: 0,
        }}>
          {config.scope}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end' }}>
          {[config.product, config.date].map((v, i) => (
            <span key={i} style={{
              fontFamily: T.mono,
              fontSize: 'clamp(6px, 0.75vw, 9px)',
              color: '#94a3b8',
              background: '#f1f5f9',
              padding: '2px 8px',
              borderRadius: 20,
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
            }}>
              {v}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ================================================================
 * SLIDE: SECTION HEADER
 * ================================================================ */
function SectionHeaderSlide({ fs }: { fs: Extract<FlatSlide, { kind: 'section-header' }> }) {
  const accent = SECTION_ACCENTS[fs.sectionIndex % SECTION_ACCENTS.length];
  const num = String(fs.sectionIndex + 1).padStart(2, '0');
  const preview = fs.section.slides[0]?.headline ?? '';

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%' }}>
      {/* Left rail */}
      <div style={{
        flex: '0 0 42%',
        background: '#1e293b',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '8%',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          right: '-25%',
          top: '-20%',
          width: '70%',
          paddingBottom: '70%',
          background: 'rgba(255,255,255,0.04)',
          borderRadius: '50%',
        }} />
        <div style={{
          fontFamily: T.serif,
          fontSize: 'clamp(40px, 7.5vw, 90px)',
          color: 'rgba(255,255,255,0.1)',
          lineHeight: 1,
          marginBottom: '4%',
        }}>
          {num}
        </div>
        <div style={{
          fontFamily: T.mono,
          fontSize: 'clamp(6px, 0.8vw, 9px)',
          color: accent,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          marginBottom: '4%',
          fontWeight: 600,
        }}>
          Section
        </div>
        <div style={{
          fontFamily: T.serif,
          fontSize: 'clamp(13px, 1.9vw, 22px)',
          color: '#fff',
          fontWeight: 400,
          lineHeight: 1.3,
        }}>
          {fs.section.title}
        </div>
      </div>

      {/* Right */}
      <div style={{ flex: 1, background: '#f8fafc' }} />
    </div>
  );
}

/* ================================================================
 * SLIDE: CONTENT
 * ================================================================ */
function ContentSlide({ fs, total }: {
  fs: Extract<FlatSlide, { kind: 'content' | 'decision' }>;
  total: number;
}) {
  const accent = SECTION_ACCENTS[fs.sectionIndex % SECTION_ACCENTS.length];
  const { slide, section } = fs;

  /* ── Decision layout ── */
  if (fs.kind === 'decision') {
    const item = slide.body[0];
    if (item.type !== 'decision') return null;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
        {/* Header */}
        <div style={{
          flexShrink: 0,
          padding: '3.5% 7% 2.5%',
          borderBottom: `1px solid ${T.borderFaint}`,
          display: 'flex',
          alignItems: 'center',
          gap: '2.5%',
        }}>
          <span style={{ fontFamily: T.mono, fontSize: 'clamp(6px, 0.8vw, 9px)', color: accent, textTransform: 'uppercase', letterSpacing: '0.18em', flexShrink: 0, fontWeight: 500 }}>
            {section.title}
          </span>
          <span style={{ color: T.borderFaint }}>·</span>
          <span style={{ fontFamily: T.serif, fontSize: 'clamp(12px, 1.65vw, 19px)', color: T.text, fontWeight: 400 }}>
            {slide.headline}
          </span>
        </div>

        {/* Cards */}
        <div style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          gap: '2.5%',
          padding: '3% 7%',
        }}>
          <div style={{ background: '#eff6ff', borderRadius: 5, padding: '4% 5%', border: '1px solid #bfdbfe', display: 'flex', flexDirection: 'column', gap: '6%' }}>
            <span style={{ fontFamily: T.mono, fontSize: 'clamp(6px, 0.68vw, 8px)', color: T.textMut, textTransform: 'uppercase', letterSpacing: '0.12em' }}>Decision</span>
            <span style={{ fontSize: 'clamp(9px, 1.05vw, 12px)', color: T.text, fontWeight: 600, lineHeight: 1.4 }}>{item.decision}</span>
          </div>

          <div style={{ background: T.bgSubtle, borderRadius: 5, padding: '4% 5%', border: `1px solid ${T.borderFaint}`, display: 'flex', flexDirection: 'column', gap: '6%' }}>
            <span style={{ fontFamily: T.mono, fontSize: 'clamp(6px, 0.68vw, 8px)', color: T.textMut, textTransform: 'uppercase', letterSpacing: '0.12em' }}>Alternative considered</span>
            <span style={{ fontSize: 'clamp(8px, 0.95vw, 11px)', color: T.textSub, fontWeight: 300, lineHeight: 1.45 }}>{item.options[0]}</span>
          </div>

          <div style={{ gridColumn: '1 / -1', background: '#fffbeb', borderRadius: 5, padding: '2.5% 5%', border: '1px solid #fde68a', display: 'flex', flexDirection: 'column', gap: '4%' }}>
            <span style={{ fontFamily: T.mono, fontSize: 'clamp(6px, 0.68vw, 8px)', color: T.textMut, textTransform: 'uppercase', letterSpacing: '0.12em' }}>Rationale & Tradeoff</span>
            <span style={{ fontSize: 'clamp(8px, 0.95vw, 11px)', color: T.textSub, fontWeight: 300, lineHeight: 1.5 }}>
              <strong style={{ color: T.text, fontWeight: 600 }}>Why: </strong>{item.rationale}
              {' '}<strong style={{ color: T.text, fontWeight: 600 }}>Cost: </strong>{item.tradeoff}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div style={{ flexShrink: 0, padding: '1.5% 7%', borderTop: `1px solid ${T.borderFaint}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: T.mono, fontSize: 'clamp(6px, 0.68vw, 8px)', color: '#cbd5e1', letterSpacing: '0.06em' }}>{slide.source ?? ''}</span>
          <span style={{ fontFamily: T.mono, fontSize: 'clamp(6px, 0.68vw, 8px)', color: '#d1d5db' }}>{fs.globalIndex + 1} / {total}</span>
        </div>
      </div>
    );
  }

  /* ── Standard content layout ── */
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
      {/* Header */}
      <div style={{
        flexShrink: 0,
        padding: '3.5% 7% 2.5%',
        borderBottom: `1px solid ${T.borderFaint}`,
        display: 'flex',
        alignItems: 'flex-start',
        gap: '2.5%',
      }}>
        <span style={{
          fontFamily: T.mono,
          fontSize: 'clamp(6px, 0.8vw, 9px)',
          color: accent,
          textTransform: 'uppercase',
          letterSpacing: '0.18em',
          flexShrink: 0,
          marginTop: '0.3em',
          fontWeight: 500,
        }}>
          {section.title}
        </span>
        <h2 style={{
          fontFamily: T.serif,
          fontSize: 'clamp(12px, 1.75vw, 20px)',
          color: T.text,
          fontWeight: 400,
          lineHeight: 1.3,
          margin: 0,
        }}>
          {slide.headline}
        </h2>
      </div>

      {/* Body */}
      <div style={{ flex: 1, padding: '3% 7% 1%', overflow: 'hidden' }}>
        {slide.body.map((item, i) => <BodyItem key={i} item={item} accent={accent} />)}
      </div>

      {/* Footer */}
      <div style={{
        flexShrink: 0,
        padding: '1.5% 7%',
        borderTop: `1px solid ${T.borderFaint}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <span style={{ fontFamily: T.mono, fontSize: 'clamp(6px, 0.68vw, 8px)', color: '#cbd5e1', letterSpacing: '0.06em' }}>
          {slide.source ?? ''}
        </span>
        <span style={{ fontFamily: T.mono, fontSize: 'clamp(6px, 0.68vw, 8px)', color: '#d1d5db' }}>
          {fs.globalIndex + 1} / {total}
        </span>
      </div>
    </div>
  );
}

/* ================================================================
 * MAIN
 * ================================================================ */
export interface CaseStudyPageProps {
  config: CaseStudyConfig;
}

export function CaseStudyPage({ config }: CaseStudyPageProps) {
  const flatSlides = buildFlatSlides(config);
  const total = flatSlides.length;
  const [current, setCurrent] = useState(0);

  const go = useCallback((n: number) => {
    setCurrent(Math.max(0, Math.min(total - 1, n)));
  }, [total]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); go(current + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(current - 1); }
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(total - 1);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, go, total]);

  const fs = flatSlides[current];

  function renderSlide(f: FlatSlide) {
    switch (f.kind) {
      case 'title':          return <TitleSlide config={config} />;
      case 'section-header': return <SectionHeaderSlide fs={f} />;
      case 'content':
      case 'decision':       return <ContentSlide fs={f} total={total} />;
    }
  }

  function dotColor(idx: number) {
    const f = flatSlides[idx];
    if (f.kind === 'title') return '#1a56db';
    return SECTION_ACCENTS[f.sectionIndex % SECTION_ACCENTS.length];
  }

  const navBtnStyle = (disabled: boolean): CSSProperties => ({
    width: 30,
    height: 30,
    borderRadius: '50%',
    border: 'none',
    background: 'transparent',
    color: disabled ? '#555' : '#bdbdbd',
    fontSize: 16,
    cursor: disabled ? 'default' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  });

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      background: T.chrome,
      fontFamily: T.sans,
      overflow: 'hidden',
      userSelect: 'none',
    }}>

      {/* Top bar */}
      <header style={{
        height: 40,
        background: T.chromeBar,
        borderBottom: `1px solid ${T.chromeBorder}`,
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: 10,
        flexShrink: 0,
      }}>
        <span style={{ fontFamily: T.serif, fontSize: 14, color: '#d0d0d0' }}>
          {config.title}
        </span>
        <span style={{
          fontFamily: T.mono,
          fontSize: 10,
          color: '#9e9e9e',
          background: '#555',
          padding: '2px 8px',
          borderRadius: 10,
          letterSpacing: '0.04em',
        }}>
          {config.product}
        </span>
      </header>

      {/* Stage */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 36px',
        overflow: 'hidden',
      }}>
        <div style={{
          width: '100%',
          maxWidth: 'min(calc((100vh - 120px) * 16 / 9), calc(100vw - 72px))',
          aspectRatio: '16 / 9',
          background: T.bg,
          boxShadow: '0 2px 8px rgba(0,0,0,0.5), 0 8px 40px rgba(0,0,0,0.35)',
          overflow: 'hidden',
          position: 'relative',
        }}>
          {renderSlide(fs)}
        </div>
      </div>

      {/* Bottom bar */}
      <footer style={{
        height: 44,
        background: T.chromeBar,
        borderTop: `1px solid ${T.chromeBorder}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        flexShrink: 0,
        padding: '0 16px',
      }}>
        <button
          onClick={() => go(current - 1)}
          disabled={current === 0}
          style={navBtnStyle(current === 0)}
          aria-label="Previous slide"
        >
          ←
        </button>

        {/* Dot strip */}
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {flatSlides.map((_, i) => {
            const active = i === current;
            const past   = i < current;
            const color  = dotColor(i);
            return (
              <button
                key={i}
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
                style={{
                  width:        active ? 8 : 5,
                  height:       active ? 8 : 5,
                  borderRadius: '50%',
                  border:       'none',
                  background:   active ? color : past ? color + '70' : '#555',
                  cursor:       'pointer',
                  padding:      0,
                  transition:   'all 0.12s',
                  flexShrink:   0,
                }}
              />
            );
          })}
        </div>

        <span style={{
          fontFamily: T.mono,
          fontSize: 11,
          color: '#9e9e9e',
          letterSpacing: '0.06em',
          minWidth: 44,
          textAlign: 'center',
        }}>
          {current + 1} / {total}
        </span>

        <button
          onClick={() => go(current + 1)}
          disabled={current === total - 1}
          style={navBtnStyle(current === total - 1)}
          aria-label="Next slide"
        >
          →
        </button>
      </footer>
    </div>
  );
}

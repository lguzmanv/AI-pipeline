import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ShowcaseConfig } from './types';
import { ShowcaseNav } from './ShowcaseNav';
import { ShowcaseSection } from './ShowcaseSection';

/* ── Swiss design tokens ────────────────────────────────────── */

const T = {
  sans:     "'IBM Plex Sans', sans-serif",
  condensed: "'Barlow Condensed', sans-serif",
  bg:       '#ffffff',
  white:    '#ffffff',
  black:    '#111111',
  accent:   '#e63946',
  border:   '#cccccc',
  inkMid:   '#444444',
  inkSoft:  '#888888',
  inkGhost: '#aaaaaa',
} as const;

/* ── Styles ─────────────────────────────────────────────────── */

const pageStyle: CSSProperties = {
  background: T.bg,
  minHeight: '100vh',
  fontFamily: T.sans,
  margin: 0,
  WebkitFontSmoothing: 'antialiased',
};

const mainContent: CSSProperties = {
  marginLeft: 220,
  padding: '56px 72px 96px',
  maxWidth: 1200,
  boxSizing: 'border-box',
};

const metaLine: CSSProperties = {
  fontFamily: T.condensed,
  fontSize: '0.72rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.14em',
  color: T.inkGhost,
  marginBottom: 12,
};

const titleStyle: CSSProperties = {
  fontFamily: T.condensed,
  fontSize: 'clamp(36px, 4vw, 60px)',
  fontWeight: 800,
  letterSpacing: '0.01em',
  textTransform: 'uppercase',
  lineHeight: 1.0,
  color: T.black,
  margin: 0,
};

const subtitleStyle: CSSProperties = {
  fontFamily: T.sans,
  fontSize: '14px',
  color: T.inkSoft,
  fontWeight: 400,
  marginTop: 16,
  marginBottom: 0,
  lineHeight: 1.65,
  maxWidth: 600,
};

const separator: CSSProperties = {
  height: 1,
  background: T.border,
  margin: '44px 0',
  border: 'none',
};

const sectionWrapper: CSSProperties = {
  marginBottom: 88,
};

const footerStyle: CSSProperties = {
  fontFamily: T.sans,
  fontSize: '0.69rem',
  fontWeight: 400,
  color: T.inkGhost,
  marginTop: 48,
  paddingTop: 24,
  borderTop: `1px solid ${T.border}`,
};

/* ── Component ──────────────────────────────────────────────── */

export interface ShowcasePageProps {
  config: ShowcaseConfig;
}

export function ShowcasePage({ config }: ShowcasePageProps) {
  const [activeId, setActiveId] = useState<string | undefined>(
    config.sections[0]?.id,
  );
  const sectionRefs = useRef<Map<string, HTMLElement>>(new Map());

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0 },
    );

    for (const el of sectionRefs.current.values()) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [config.sections]);

  function registerRef(id: string, el: HTMLElement | null) {
    if (el) {
      sectionRefs.current.set(id, el);
    } else {
      sectionRefs.current.delete(id);
    }
  }

  return (
    <div style={pageStyle}>
      <ShowcaseNav sections={config.sections} activeId={activeId} preambleNav={config.preambleNav} />

      <main style={mainContent}>
        {/* Hero header */}
        <header>
          <div style={metaLine}>
            {config.meta.pdr} &middot; {config.meta.date}
          </div>
          <h1 style={titleStyle}>{config.title}</h1>
          <p style={subtitleStyle}>{config.subtitle}</p>
        </header>

        <hr style={separator} />

        {/* Preamble */}
        {config.preamble && (
          <div
            id="preamble"
            ref={(el) => registerRef('preamble', el)}
            style={{ marginBottom: 88 }}
            dangerouslySetInnerHTML={{ __html: config.preamble }}
          />
        )}

        {/* Wireframes heading */}
        {config.preamble && (
          <>
            <hr style={separator} />
            <h2 style={{
              fontFamily: T.condensed,
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: T.inkGhost,
              marginBottom: 44,
            }}>Wireframes</h2>
          </>
        )}

        {/* Sections */}
        {config.sections.map((section) => (
          <div
            key={section.id}
            id={section.id}
            ref={(el) => registerRef(section.id, el)}
            style={sectionWrapper}
          >
            <ShowcaseSection section={section} alts={config.alts} />
          </div>
        ))}

        {/* Footer */}
        <footer style={footerStyle}>
          Generated {config.meta.date} from {config.meta.pdr}
        </footer>
      </main>
    </div>
  );
}

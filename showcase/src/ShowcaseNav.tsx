import type { CSSProperties } from 'react';
import type { ShowcaseSection, PreambleNavItem } from './types';

/* ── Swiss design tokens ────────────────────────────────────── */

const T = {
  sans:     "'IBM Plex Sans', sans-serif",
  white:    '#ffffff',
  black:    '#111111',
  accent:   '#e63946',
  border:   '#cccccc',
  inkSoft:  '#888888',
  inkGhost: '#aaaaaa',
} as const;

/* ── Styles ─────────────────────────────────────────────────── */

const navContainer: CSSProperties = {
  position: 'fixed',
  left: 0,
  top: 0,
  width: 220,
  height: '100vh',
  background: T.white,
  borderRight: `1px solid ${T.border}`,
  paddingTop: 36,
  paddingLeft: 32,
  paddingRight: 24,
  boxSizing: 'border-box',
  overflowY: 'auto',
  zIndex: 100,
};

const listStyle: CSSProperties = {
  listStyle: 'none',
  margin: 0,
  padding: 0,
};

const groupLabel: CSSProperties = {
  fontFamily: T.sans,
  fontSize: '0.625rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.1em',
  color: T.inkGhost,
  margin: '22px 0 8px',
  paddingBottom: 8,
  borderBottom: `1px solid ${T.border}`,
};

function linkStyle(isActive: boolean): CSSProperties {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: 9,
    fontFamily: T.sans,
    fontSize: '0.75rem',
    fontWeight: isActive ? 600 : 500,
    color: isActive ? T.accent : T.inkSoft,
    textDecoration: 'none',
    padding: '7px 0',
    transition: 'color 0.15s',
    lineHeight: 1.4,
  };
}

function navNumStyle(isActive: boolean): CSSProperties {
  return {
    fontFamily: T.sans,
    fontSize: '0.7rem',
    fontWeight: 700,
    color: isActive ? T.accent : T.inkGhost,
    minWidth: 16,
    flexShrink: 0,
  };
}

/* ── Component ──────────────────────────────────────────────── */

export interface ShowcaseNavProps {
  sections: ShowcaseSection[];
  activeId?: string;
  preambleNav?: PreambleNavItem[];
}

export function ShowcaseNav({ sections, activeId, preambleNav }: ShowcaseNavProps) {
  return (
    <nav style={navContainer} aria-label="Showcase navigation">
      <ul style={listStyle}>
        {preambleNav && preambleNav.length > 0 && (
          <>
            <li style={groupLabel}>Product Thinking</li>
            {preambleNav.map((item, i) => (
              <li key={item.id}>
                <a href={`#${item.id}`} style={linkStyle(item.id === activeId)}>
                  <span style={navNumStyle(item.id === activeId)}>{i + 1}.</span>
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
            <li style={groupLabel}>Wireframes</li>
          </>
        )}
        {sections.map((section, i) => (
          <li key={section.id}>
            <a href={`#${section.id}`} style={linkStyle(section.id === activeId)}>
              <span style={navNumStyle(section.id === activeId)}>{i + 1}.</span>
              <span>{section.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

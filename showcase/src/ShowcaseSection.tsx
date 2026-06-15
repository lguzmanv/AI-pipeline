import { useState, useRef, useLayoutEffect, useCallback, useMemo, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { AltDefinition, PinDefinition, ShowcaseSection as SectionType } from './types';

/* ── Swiss design tokens ────────────────────────────────────── */

const T = {
  sans: "'IBM Plex Sans', sans-serif",
  condensed: "'Barlow Condensed', sans-serif",
  ink: '#111111',
  inkMid: '#444444',
  inkSoft: '#888888',
  inkGhost: '#aaaaaa',
  accent: '#e63946',
  border: '#cccccc',
  borderStrong: '#999999',
} as const;

/* ── Browser chrome palette ─────────────────────────────────── */

const C = {
  barBg: '#ececec',
  dot: '#c8c8c8',
  urlBar: '#e0e0e0',
  tabActive: '#e4e4e4',
  tabText: '#4a4a4a',
  tabTextMuted: '#999',
  border: '#d0d0d0',
} as const;

/* ── Pin constants ──────────────────────────────────────────── */

const CARD_W = 280;
const CARD_GAP = 10;

/* ── Styles ─────────────────────────────────────────────────── */

const sectionContainer: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 0,
};

const headerArea: CSSProperties = {
  marginBottom: 20,
};

const stageNumberStyle: CSSProperties = {
  fontFamily: T.condensed,
  fontSize: '0.72rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.14em',
  color: T.inkGhost,
  marginBottom: 6,
};

const titleStyle: CSSProperties = {
  fontFamily: T.condensed,
  fontSize: '1.6rem',
  fontWeight: 800,
  letterSpacing: '0.02em',
  textTransform: 'uppercase',
  color: T.ink,
  margin: 0,
  lineHeight: 1.1,
};

const subtitleStyle: CSSProperties = {
  fontFamily: T.sans,
  fontSize: '0.875rem',
  color: T.inkSoft,
  margin: '8px 0 0',
  fontWeight: 400,
  lineHeight: 1.55,
};

function wireframeContainerStyle(height: number): CSSProperties {
  return {
    position: 'relative',
    height,
    overflow: 'hidden',
    background: '#f5f5f7',
    border: `1px solid ${T.border}`,
  };
}

const chromeBar: CSSProperties = {
  height: 36,
  background: C.barBg,
  borderBottom: `1px solid ${C.border}`,
  display: 'flex',
  alignItems: 'center',
  padding: '0 12px',
  gap: 8,
  userSelect: 'none',
  flexShrink: 0,
};

function dotStyle(_i: number): CSSProperties {
  return {
    width: 10,
    height: 10,
    borderRadius: '50%',
    background: C.dot,
    marginLeft: _i === 0 ? 0 : 4,
  };
}

const tabStyle: CSSProperties = {
  padding: '4px 12px',
  fontSize: 11,
  fontFamily: T.sans,
  background: C.tabActive,
  color: C.tabText,
  letterSpacing: '0.03em',
};

const tabPlusStyle: CSSProperties = {
  padding: '4px 8px',
  fontSize: 11,
  fontFamily: T.sans,
  color: C.tabTextMuted,
};

const urlBarStyle: CSSProperties = {
  flex: 1,
  maxWidth: 480,
  height: 20,
  background: C.urlBar,
  margin: '0 auto',
};

const contentArea: CSSProperties = {
  position: 'relative',
  height: 'calc(100% - 37px)',
  overflow: 'hidden',
  background: '#ffffff',
};

const annotationArea: CSSProperties = {
  borderTop: `1px solid ${T.border}`,
  paddingTop: 24,
  marginTop: 20,
  fontFamily: T.sans,
  fontSize: '0.875rem',
  lineHeight: 1.65,
  color: T.inkSoft,
};

/* ── Alt nav styles ─────────────────────────────────────────── */

const altNavBar: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  marginBottom: 12,
  flexWrap: 'wrap',
};

function altNavPill(active: boolean, ambitious: boolean): CSSProperties {
  const accentColor = ambitious ? T.accent : T.ink;
  if (active) {
    return {
      padding: '4px 12px',
      fontSize: '0.69rem',
      fontWeight: 700,
      fontFamily: T.condensed,
      letterSpacing: '0.1em',
      textTransform: 'uppercase' as const,
      cursor: 'pointer',
      border: `1px solid ${accentColor}`,
      background: accentColor,
      color: '#fff',
    };
  }
  return {
    padding: '4px 12px',
    fontSize: '0.69rem',
    fontWeight: 700,
    fontFamily: T.condensed,
    letterSpacing: '0.1em',
    textTransform: 'uppercase' as const,
    cursor: 'pointer',
    border: `1px solid ${T.border}`,
    background: 'transparent',
    color: ambitious ? T.accent : T.inkMid,
  };
}

const altDivider: CSSProperties = {
  width: 1,
  height: 14,
  background: T.border,
  margin: '0 4px',
};

/* ── Alt description card ───────────────────────────────────── */

function AltDescriptionCard({ alt }: { alt: AltDefinition }) {
  const isAmbitious = alt.tier.toLowerCase().includes('ambitious');
  const tierColor = isAmbitious ? T.accent : T.ink;

  return (
    <div style={{
      background: '#fff',
      border: `1px solid ${T.border}`,
      padding: '16px 20px',
      marginTop: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{
          fontFamily: T.condensed,
          fontSize: '0.72rem',
          fontWeight: 800,
          textTransform: 'uppercase' as const,
          letterSpacing: '0.12em',
          color: tierColor,
        }}>
          Alt {alt.key}: {alt.label}
        </span>
        <span style={{
          fontSize: '0.63rem',
          fontWeight: 600,
          padding: '2px 7px',
          background: isAmbitious ? 'rgba(230,57,70,0.06)' : '#f5f5f5',
          color: tierColor,
          border: `1px solid ${isAmbitious ? 'rgba(230,57,70,0.2)' : T.border}`,
          textTransform: 'uppercase' as const,
          letterSpacing: '0.08em',
          fontFamily: T.condensed,
        }}>
          {alt.tier}
        </span>
      </div>
      <p style={{
        margin: '0 0 10px',
        fontFamily: T.sans,
        fontSize: '0.875rem',
        lineHeight: 1.6,
        color: T.inkMid,
        fontWeight: 300,
      }}>
        {alt.frame}
      </p>
      <div style={{
        padding: '9px 12px',
        background: '#f5f5f5',
        borderLeft: `3px solid ${T.inkGhost}`,
        fontFamily: T.sans,
        fontSize: '0.83rem',
        color: T.inkSoft,
        lineHeight: 1.6,
      }}>
        <strong style={{ color: T.inkMid, fontWeight: 600 }}>Tradeoff: </strong>
        {alt.tradeoff}
      </div>
    </div>
  );
}

/* ── Pin marker (portal) ────────────────────────────────────── */

interface PinMarkerProps {
  pin: PinDefinition;
  anchorRect: DOMRect;
  isOpen: boolean;
  onToggle: (anchor: string) => void;
}

function PinMarker({ pin, anchorRect, isOpen, onToggle }: PinMarkerProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [cardPos, setCardPos] = useState<{ top: number; left: number } | null>(null);

  const isAmbitious = pin.tier === 'ambitious';
  const pinBg = T.accent;

  // Pin dot position: top-right corner of anchor element
  const dotTop = anchorRect.top + 10;
  const dotLeft = anchorRect.right - 20;

  useLayoutEffect(() => {
    if (!isOpen || !cardRef.current) return;

    const card = cardRef.current;
    // Measure card height while hidden
    card.style.visibility = 'hidden';
    card.style.top = '-9999px';
    card.style.left = '-9999px';
    const cardH = card.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = dotLeft + 20 + CARD_GAP;
    if (left + CARD_W > vw - 12) left = dotLeft - CARD_W - CARD_GAP;
    left = Math.max(12, Math.min(left, vw - CARD_W - 12));

    let top = dotTop;
    if (top + cardH > vh - 12) top = dotTop - cardH + 20;
    top = Math.max(12, top);

    setCardPos({ top, left });
    card.style.visibility = 'visible';
    card.style.top = top + 'px';
    card.style.left = left + 'px';
  }, [isOpen, dotTop, dotLeft]);

  return createPortal(
    <>
      {/* Pin dot */}
      <button
        onClick={(e) => { e.stopPropagation(); onToggle(pin.anchor); }}
        style={{
          position: 'fixed',
          top: dotTop,
          left: dotLeft,
          width: 30,
          height: 30,
          borderRadius: '50%',
          background: pinBg,
          border: '2.5px solid #fff',
          boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
          cursor: 'pointer',
          zIndex: 9998,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
          transition: 'transform 0.15s ease',
          transform: isOpen ? 'scale(1.2)' : 'scale(1)',
        }}
        title={pin.label}
      >
        <span style={{
          fontFamily: T.sans,
          fontSize: '0.72rem',
          fontWeight: 700,
          color: '#fff',
          lineHeight: 1,
          letterSpacing: '-0.01em',
        }}>
          {pin.anchor.substring(0, 1).toUpperCase()}
        </span>
      </button>

      {/* Card */}
      {isOpen && (
        <div
          ref={cardRef}
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: cardPos?.top ?? -9999,
            left: cardPos?.left ?? -9999,
            width: CARD_W,
            zIndex: 9999,
            background: '#fff',
            border: `1px solid ${T.border}`,
            padding: '14px 16px',
            fontFamily: T.sans,
            visibility: cardPos ? 'visible' : 'hidden',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: pinBg,
              flexShrink: 0,
              marginTop: 1,
            }} />
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                textTransform: 'uppercase' as const,
                letterSpacing: '0.1em',
                color: isAmbitious ? T.accent : T.inkMid,
                marginBottom: 2,
              }}>
                {pin.label}
              </div>
              <div style={{
                fontSize: '0.62rem',
                fontWeight: 500,
                padding: '1px 6px',
                background: isAmbitious ? 'rgba(230,57,70,0.06)' : '#f4f4f4',
                color: isAmbitious ? T.accent : T.inkSoft,
                display: 'inline-block',
                textTransform: 'uppercase' as const,
                letterSpacing: '0.07em',
                fontFamily: T.condensed,
              }}>
                {pin.tier}
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onToggle(pin.anchor); }}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: T.inkGhost,
                fontSize: '1rem',
                lineHeight: 1,
                padding: 0,
                flexShrink: 0,
              }}
            >
              ×
            </button>
          </div>

          {/* Body */}
          <p style={{
            margin: '0 0 10px',
            fontSize: '0.83rem',
            lineHeight: 1.6,
            color: T.inkSoft,
            fontFamily: T.sans,
          }}>
            {pin.body}
          </p>

          {/* Tradeoff */}
          {pin.tradeoff && (
            <div style={{
              padding: '8px 10px',
              background: '#f5f5f5',
              borderLeft: `3px solid ${T.inkGhost}`,
              fontSize: '0.78rem',
              color: T.inkSoft,
              lineHeight: 1.55,
              fontFamily: T.sans,
            }}>
              <strong style={{ color: T.inkMid, fontWeight: 600 }}>Tradeoff: </strong>
              {pin.tradeoff}
            </div>
          )}
        </div>
      )}
    </>,
    document.body,
  );
}

/* ── Component ──────────────────────────────────────────────── */

export interface ShowcaseSectionProps {
  section: SectionType;
  /** Alt definitions for per-section alt nav. */
  alts?: AltDefinition[];
}

export function ShowcaseSection({ section, alts }: ShowcaseSectionProps) {
  const stateNames = Object.keys(section.states);
  const [activeAlt, setActiveAlt] = useState<string | null>(null);
  const [openPin, setOpenPin] = useState<string | null>(null);
  const [pinsVisible, setPinsVisible] = useState(true);
  const [anchorRects, setAnchorRects] = useState<Map<string, DOMRect>>(new Map());
  const contentRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<() => void>(() => {});

  // Determine which component to render
  let ActiveComponent = section.states[stateNames[0] ?? ''];
  if (activeAlt) {
    const altKey = `— ${activeAlt}:`;
    const altStateName = stateNames.find((k) => k.startsWith(altKey));
    if (altStateName) ActiveComponent = section.states[altStateName];
  }

  const activeAltDef = activeAlt ? alts?.find((a) => a.key === activeAlt) : null;

  // Stable memoized pins list — only recomputes when activeAlt or section.pins changes
  const activePins = useMemo(
    () => section.pins?.filter((p) => p.alt === (activeAlt ?? '')) ?? [],
    [activeAlt, section.pins],
  );

  // Scan for data-pin-anchor elements; re-runs only when alt or rendered component changes
  useLayoutEffect(() => {
    const scan = () => {
      if (!contentRef.current || activePins.length === 0) {
        setAnchorRects(new Map());
        return;
      }
      const map = new Map<string, DOMRect>();
      for (const pin of activePins) {
        const el = contentRef.current.querySelector<HTMLElement>(`[data-pin-anchor="${pin.anchor}"]`);
        if (el) map.set(pin.anchor, el.getBoundingClientRect());
      }
      setAnchorRects(map);
    };
    scanRef.current = scan;
    scan();
    window.addEventListener('scroll', scan, { passive: true });
    window.addEventListener('resize', scan, { passive: true });
    return () => {
      window.removeEventListener('scroll', scan);
      window.removeEventListener('resize', scan);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAlt, ActiveComponent]);

  // Close open pin on document click
  useLayoutEffect(() => {
    if (!openPin) return;
    const handler = () => setOpenPin(null);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [openPin]);

  const handlePinToggle = useCallback((anchor: string) => {
    setOpenPin((prev) => (prev === anchor ? null : anchor));
    setTimeout(() => scanRef.current(), 0);
  }, []);

  return (
    <div style={sectionContainer}>
      {/* Section header */}
      <div style={headerArea}>
        {section.stageNumber && (
          <div style={stageNumberStyle}>{section.stageNumber}</div>
        )}
        <h2 style={titleStyle}>{section.title}</h2>
        {section.subtitle && <p style={subtitleStyle}>{section.subtitle}</p>}
      </div>

      {/* Per-section alt nav */}
      {alts && alts.length > 0 && (
        <div style={altNavBar}>
          <button
            style={altNavPill(activeAlt === null, false)}
            onClick={() => { setActiveAlt(null); setOpenPin(null); }}
          >
            Recommended
          </button>
          <div style={altDivider} />
          {alts.map((alt) => {
            const isAmbitious = alt.tier.toLowerCase().includes('ambitious');
            return (
              <button
                key={alt.key}
                style={altNavPill(activeAlt === alt.key, isAmbitious)}
                onClick={() => { setActiveAlt(alt.key); setOpenPin(null); }}
              >
                {alt.key}: {alt.label}
              </button>
            );
          })}
          {/* Annotations toggle — only shown when an alt is active and has pins */}
          {activeAlt && activePins.length > 0 && (
            <>
              <div style={{ flex: 1 }} />
              <button
                onClick={() => { setPinsVisible((v) => !v); setOpenPin(null); }}
                style={{
                  padding: '4px 10px',
                  fontSize: '0.69rem',
                  fontWeight: 700,
                  fontFamily: T.condensed,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase' as const,
                  cursor: 'pointer',
                  border: `1px solid ${pinsVisible ? T.accent : T.border}`,
                  background: pinsVisible ? T.accent : 'transparent',
                  color: pinsVisible ? '#fff' : T.inkSoft,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <span style={{ fontSize: '0.8rem' }}>{pinsVisible ? '◉' : '○'}</span>
                {pinsVisible ? 'Hide annotations' : 'Show annotations'}
              </button>
            </>
          )}
        </div>
      )}

      {/* Wireframe area */}
      <div style={wireframeContainerStyle(section.height ?? 700)}>
        {/* Browser chrome */}
        <div style={chromeBar}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={dotStyle(i)} />
          ))}
          <div style={{ width: 12 }} />
          <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <span style={tabStyle}>{section.title}</span>
            <span style={tabPlusStyle}>+</span>
          </div>
          <div style={urlBarStyle} />
          <div style={{ width: 48 }} />
        </div>

        {/* Rendered wireframe */}
        <div ref={contentRef} style={contentArea}>
          {ActiveComponent ? (
            <ActiveComponent />
          ) : activeAlt ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              fontFamily: T.sans,
              fontSize: '0.8rem',
              color: T.inkGhost,
              letterSpacing: '0.05em',
            }}>
              No alt wireframe for this section
            </div>
          ) : null}
        </div>
      </div>

      {/* Pin markers (portals) */}
      {pinsVisible && activePins.map((pin) => {
        const rect = anchorRects.get(pin.anchor);
        if (!rect) return null;
        return (
          <PinMarker
            key={pin.anchor}
            pin={pin}
            anchorRect={rect}
            isOpen={openPin === pin.anchor}
            onToggle={handlePinToggle}
          />
        );
      })}

      {/* Alt description card */}
      {activeAltDef && <AltDescriptionCard alt={activeAltDef} />}

      {/* Annotation — only shown when Recommended is active */}
      {!activeAlt && section.annotation && (
        <div style={annotationArea}>
          <style dangerouslySetInnerHTML={{ __html: `
            .ann-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 24px 40px;
            }
            .ann-block h3 {
              font-family: 'Barlow Condensed', sans-serif;
              font-size: 0.69rem;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.14em;
              color: #aaaaaa;
              margin: 0 0 8px;
            }
            .ann-block p {
              margin: 0 0 8px;
              font-family: 'IBM Plex Sans', sans-serif;
              font-size: 0.875rem;
              line-height: 1.65;
              color: #888888;
              font-weight: 300;
            }
            .ann-block ul {
              margin: 0; padding: 0; list-style: none;
            }
            .ann-block ul li {
              padding-left: 14px;
              position: relative;
              margin-bottom: 5px;
              font-family: 'IBM Plex Sans', sans-serif;
              font-size: 0.85rem;
              line-height: 1.55;
              color: #888888;
              font-weight: 300;
            }
            .ann-block ul li::before {
              content: '';
              position: absolute;
              left: 0;
              top: 0.6em;
              width: 4px;
              height: 4px;
              background: #cccccc;
            }
            .ann-block ul li strong {
              font-weight: 600;
              color: #444444;
            }
          `}} />
          <div className="ann-grid" dangerouslySetInnerHTML={{ __html: section.annotation }} />
        </div>
      )}
    </div>
  );
}

import type { CSSProperties } from 'react';

const tokens = {
  activeBg: '#0071e3',
  activeText: '#FFFFFF',
  inactiveBg: 'rgba(0,0,0,0.06)',
  inactiveText: '#424245',
  altActiveBg: '#6d28d9',
  altActiveText: '#FFFFFF',
  altInactiveBg: '#f5f3ff',
  altInactiveText: '#6d28d9',
  altBorder: '#c4b5fd',
  sans: "'Plus Jakarta Sans', -apple-system, sans-serif",
} as const;

const containerStyle: CSSProperties = {
  display: 'flex',
  gap: 6,
  flexWrap: 'wrap',
  alignItems: 'center',
};

function pillStyle(isActive: boolean, isAlt: boolean): CSSProperties {
  if (isAlt) {
    return {
      padding: '5px 14px',
      borderRadius: 20,
      border: `1px dashed ${isActive ? tokens.altActiveBg : tokens.altBorder}`,
      background: isActive ? tokens.altActiveBg : tokens.altInactiveBg,
      color: isActive ? tokens.altActiveText : tokens.altInactiveText,
      fontFamily: tokens.sans,
      fontSize: '0.75rem',
      fontWeight: isActive ? 600 : 500,
      cursor: 'pointer',
      transition: 'background 0.15s ease, color 0.15s ease',
      lineHeight: 1.4,
      whiteSpace: 'nowrap',
    };
  }
  return {
    padding: '6px 14px',
    borderRadius: 20,
    border: 'none',
    background: isActive ? tokens.activeBg : tokens.inactiveBg,
    color: isActive ? tokens.activeText : tokens.inactiveText,
    fontFamily: tokens.sans,
    fontSize: '0.75rem',
    fontWeight: isActive ? 600 : 500,
    cursor: 'pointer',
    transition: 'background 0.15s ease, color 0.15s ease',
    lineHeight: 1.4,
    whiteSpace: 'nowrap',
  };
}

const separatorStyle: CSSProperties = {
  width: 1,
  height: 16,
  background: '#D0D5DD',
  margin: '0 4px',
  flexShrink: 0,
};

export interface StateToggleProps {
  states: string[];
  active: string;
  onSelect: (s: string) => void;
}

export function StateToggle({ states, active, onSelect }: StateToggleProps) {
  const firstAltIndex = states.findIndex((s) => s.startsWith('—'));

  return (
    <div style={containerStyle} role="tablist" aria-label="Wireframe state">
      {states.flatMap((name, i) => {
        const isAlt = name.startsWith('—');
        const label = isAlt ? name.slice(2) : name;
        const pill = (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={name === active}
            style={pillStyle(name === active, isAlt)}
            onClick={() => onSelect(name)}
          >
            {label}
          </button>
        );
        return i === firstAltIndex
          ? [<div key="__sep" style={separatorStyle} aria-hidden />, pill]
          : [pill];
      })}
    </div>
  );
}

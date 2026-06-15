import type { ComponentType } from 'react';

/* ================================================================
 * Case Study types
 * ================================================================ */

export type CaseStudyBodyItem =
  | { type: 'text'; content: string }
  | { type: 'bullets'; items: (string | { bold: string; rest: string })[] }
  | { type: 'quote'; text: string; attribution: string }
  | { type: 'stories'; items: string[] }
  | { type: 'subsection'; title: string; items: string[] }
  | { type: 'decision'; question: string; options: string[]; decision: string; rationale: string; tradeoff: string }
  | { type: 'table'; rows: { label: string; value: string }[] };

export interface CaseStudySlide {
  headline: string;
  body: CaseStudyBodyItem[];
  source?: string;
}

export interface CaseStudySectionDef {
  id: string;
  title: string;
  slides: CaseStudySlide[];
}

export interface CaseStudyConfig {
  type: 'case-study';
  title: string;
  product: string;
  scope: string;
  date: string;
  outputName: string;
  artifacts: string[];
  sections: CaseStudySectionDef[];
}

/* ================================================================
 * Wireframe Showcase types
 * ================================================================ */

export interface ShowcaseSection {
  id: string;
  title: string;
  subtitle?: string;
  stageNumber?: string;
  phase?: 'interactive' | 'execution' | 'gate';
  states: Record<string, ComponentType>;
  annotation: string;
  /** Per-alt annotation content. Keys must match the state names of alt pills (e.g., '— A: Risk-First'). */
  altAnnotations?: Record<string, string>;
  /** Override the default wireframe container height (default: 700). */
  height?: number;
  /** Contextual annotation pins rendered on data-pin-anchor elements inside story components. */
  pins?: PinDefinition[];
}

export interface PinDefinition {
  /** Matches `data-pin-anchor` on an element inside the rendered story component. */
  anchor: string;
  alt: string;
  label: string;
  tier: 'grounded' | 'ambitious';
  body: string;
  tradeoff?: string;
}

export interface AltDefinition {
  key: string;       // 'A' | 'B' | 'C' | 'D'
  label: string;     // e.g. 'Risk-First Ordering'
  tier: string;      // e.g. 'Grounded · Incremental'
  frame: string;     // one sentence — the organizing principle
  tradeoff: string;  // what this approach sacrifices
}

export interface PreambleNavItem {
  id: string;
  label: string;
}

export interface ShowcaseConfig {
  title: string;
  subtitle: string;
  meta: { pdr: string; date: string };
  /** Output filename. Format: {seq}.{FeatureName}-{DraftVersion} (e.g., '001.IncidentResponse-Draft01') */
  outputName: string;
  /** 'grayscale' applies white-bg wireframe token overrides. 'dark' uses default dark tokens. */
  theme?: 'grayscale' | 'dark';
  /** Raw HTML rendered as context before wireframe sections (e.g., PDR journey content). */
  preamble?: string;
  /** Nav items for the preamble section. Each id must match an anchor in the preamble HTML. */
  preambleNav?: PreambleNavItem[];
  sections: ShowcaseSection[];
  /** Structured alt definitions for alt-first navigation. When present, renders a top-level alt nav bar. */
  alts?: AltDefinition[];
}

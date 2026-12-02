export type ModuleId =
  | 'mod-01'
  | 'mod-02'
  | 'mod-03'
  | 'mod-04'
  | 'mod-05'
  | 'mod-06'
  | 'mod-07'
  | 'mod-08';

export type FontScale = 'base' | 'lg' | 'xl';

export interface ModuleMeta {
  id: ModuleId;
  number: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  sections: string;
  pages: string[];
}

export interface FigureAsset {
  id: string;
  src: string;
  alt: string;
  caption: string;
  reference: string;
  aspectClass?: string;
}

export interface GlossaryItem {
  term: string;
  en: string;
  definition: string;
  section: string;
}

export interface HotspotItem {
  id: string;
  number: number;
  title: string;
  en: string;
  description: string;
  x: number;
  y: number;
}

export interface McqQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  section: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export interface MatchingSet {
  id: string;
  title: string;
  subtitle: string;
  pairs: MatchingPair[];
}

export interface MindMapNodeData {
  id: string;
  label: string;
  section: string;
  summary: string;
  keyPoints: string[];
  moduleId: ModuleId;
  accent?: 'indigo' | 'teal' | 'amber';
  children?: MindMapNodeData[];
}

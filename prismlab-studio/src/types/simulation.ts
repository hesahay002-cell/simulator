export type SubjectType = 'Physics' | 'Chemistry' | 'Mathematics';
export type SubjectSelection = 'Auto' | SubjectType;
export type ExplanationLanguage = 'English' | 'Hinglish';

export interface FormulaItem {
  name: string;
  equation: string;
  meaning: string;
}

export interface ReelScriptData {
  hookKicker: string;
  heading: string;
  subheading: string;
  narration: string;
}

export interface SimulationArtifact {
  id: string;
  title: string;
  subject: SubjectType;
  subtopic: string;
  language: ExplanationLanguage;
  summary: string;
  keyFormulas: FormulaItem[];
  jeeTraps: string[];
  conceptsCovered: string[];
  html: string;
  createdAt: string;
  isPreset?: boolean;
  reelScript?: ReelScriptData;
}

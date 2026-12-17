export const LETTER_GRADES = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export type LetterGrade = (typeof LETTER_GRADES)[number];
export type PassKey = string;
export type PassFailKey = string;
export type CardKey = string;
export const UNKNOWN_KEY: CardKey = 'unknown';

export interface ResolvedGrade {
  readonly kind: 'resolved';
  readonly key: CardKey;
  readonly passAlternatives: readonly PassKey[];
}

export interface ScaleCheck {
  readonly kind: 'scaleCheck';
  readonly passAlternatives: readonly PassKey[];
}

export type GradeClassification = ResolvedGrade | ScaleCheck;

export interface GradeVocabulary {
  readonly defaultPassAlternatives: readonly PassKey[];
  readonly classifyGradeText: (text: string) => GradeClassification | null;
  readonly passKeyForScaleLabel: (label: string) => PassKey | null;
}

export function isLetterGrade(text: string): text is LetterGrade {
  return (LETTER_GRADES as readonly string[]).includes(text);
}

export function isPassKey(key: CardKey): boolean {
  return key !== 'fail' && key !== UNKNOWN_KEY && !isLetterGrade(key);
}

export function isPassFailKey(key: CardKey): boolean {
  return key === 'fail' || isPassKey(key);
}

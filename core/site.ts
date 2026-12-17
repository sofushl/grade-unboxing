import type { CardKey, GradeVocabulary } from './grades/card-model';

export interface GradeSite {
  readonly gradeSelector: string;
  readonly vocabulary: GradeVocabulary;
  readonly loadScaleLabels: (span: HTMLElement) => Promise<string[] | null>;
  readonly artworkUrl: (key: CardKey) => string;
}

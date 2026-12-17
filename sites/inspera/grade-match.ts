import type { LetterGrade } from '../../core/grades/card-model';

export interface GradeMatch {
  readonly grade: LetterGrade;
  readonly start: number;
  readonly end: number;
}

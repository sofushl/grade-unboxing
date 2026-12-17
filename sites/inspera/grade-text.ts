import type { GradeMatch } from './grade-match';
import { isLetterGrade } from '../../core/grades/card-model';

const TOKEN_PATTERN = /(?<![\p{L}\p{N}])(?<token>[A-F]|[Ss]tryk)(?![\p{L}\p{N}])/u;

export function findInsperaGrade(text: string): GradeMatch | null {
  const found = TOKEN_PATTERN.exec(text);
  if (found === null) {
    return null;
  }
  const token = found.groups?.['token'] ?? '';
  const grade = token === 'stryk' || token === 'Stryk' ? 'F' : token;
  if (!isLetterGrade(grade)) {
    return null;
  }
  const start = found.index;
  return { end: start + token.length, grade, start };
}

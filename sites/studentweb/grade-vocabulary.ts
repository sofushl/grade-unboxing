import type { GradeClassification, GradeVocabulary, PassKey } from '../../core/grades/card-model';
import { isLetterGrade } from '../../core/grades/card-model';

const PASS_TEXT_TO_KEY: ReadonlyArray<[RegExp, PassKey]> = [
  [/^bestått$/iu, 'passB'],
  [/^greidd$/iu, 'passGreidd'],
  [/^passed$/iu, 'passP'],
  [/^(?:godkjent|godkjend)$/iu, 'passG'],
  [/^approved$/iu, 'passApproved'],
];

const RESOLVED_TEXT_TO_KEY: ReadonlyArray<[RegExp, string]> = [
  ...PASS_TEXT_TO_KEY,
  [/^(?:ikke|ikkje)\s+(?:godkjent|godkjend)$/iu, 'fail'],
];

const NOT_PASS_TEXT = /^(?:ikke\s+bestått|ikkje\s+greidd|fail|failed|stryk)$/iu;
const ENGLISH_FAIL_TEXT = /^(?:fail|failed)$/iu;

const NORWEGIAN_PASS_ALTERNATIVES: readonly PassKey[] = ['passB'];
const ENGLISH_PASS_ALTERNATIVES: readonly PassKey[] = ['passApproved', 'passP'];
const PASSED_CARDS_AS_FAIL_DECOYS: readonly PassKey[] = ['passG'];

export function passKeyForScaleLabel(label: string): PassKey | null {
  const text = label.trim();
  const match = PASS_TEXT_TO_KEY.find(([pattern]) => pattern.test(text));
  return match ? match[1] : null;
}

function classifyGradeText(gradeText: string): GradeClassification | null {
  const text = gradeText.trim().replaceAll(/\s+/gu, ' ');
  const resolved = RESOLVED_TEXT_TO_KEY.find(([pattern]) => pattern.test(text));
  if (resolved) {
    const [, key] = resolved;
    const passAlternatives =
      key === 'fail' ? PASSED_CARDS_AS_FAIL_DECOYS : NORWEGIAN_PASS_ALTERNATIVES;
    return { key, kind: 'resolved', passAlternatives };
  }
  if (NOT_PASS_TEXT.test(text)) {
    const passAlternatives = ENGLISH_FAIL_TEXT.test(text)
      ? ENGLISH_PASS_ALTERNATIVES
      : NORWEGIAN_PASS_ALTERNATIVES;
    return { kind: 'scaleCheck', passAlternatives };
  }
  if (isLetterGrade(text)) {
    return { key: text, kind: 'resolved', passAlternatives: NORWEGIAN_PASS_ALTERNATIVES };
  }
  return null;
}

export const studentwebVocabulary: GradeVocabulary = {
  classifyGradeText,
  defaultPassAlternatives: NORWEGIAN_PASS_ALTERNATIVES,
  passKeyForScaleLabel,
};

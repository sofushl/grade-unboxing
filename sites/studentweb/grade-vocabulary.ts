import type { GradeClassification, GradeVocabulary, PassKey } from '../../core/grades/card-model';
import { isLetterGrade } from '../../core/grades/card-model';

const PASS_LABELS: ReadonlyArray<readonly [RegExp, PassKey]> = [
  [/^bestått$/iu, 'passB'],
  [/^greidd$/iu, 'passGreidd'],
  [/^passed$/iu, 'passP'],
  [/^(?:godkjent|godkjend)$/iu, 'passG'],
  [/^approved$/iu, 'passApproved'],
];

const NOT_PASSED_RESOLVES_TO_FAIL = /^(?:ikke|ikkje)\s+(?:godkjent|godkjend)$/iu;
const NEEDS_SCALE_CHECK = /^(?:ikke\s+bestått|ikkje\s+greidd|fail|failed|stryk)$/iu;
const ENGLISH_FAIL = /^(?:fail|failed)$/iu;

const NORWEGIAN_ALTERNATIVES: readonly PassKey[] = ['passB'];
const ENGLISH_ALTERNATIVES: readonly PassKey[] = ['passApproved', 'passP'];
const FAIL_DECOYS: readonly PassKey[] = ['passG'];

export function passKeyForScaleLabel(label: string): PassKey | null {
  const text = label.trim();
  const rule = PASS_LABELS.find(([pattern]) => pattern.test(text));
  return rule ? rule[1] : null;
}

function classifyGradeText(gradeText: string): GradeClassification | null {
  const text = gradeText.trim().replaceAll(/\s+/gu, ' ');

  const passKey = passKeyForScaleLabel(text);
  if (passKey !== null) {
    return { key: passKey, kind: 'resolved', passAlternatives: NORWEGIAN_ALTERNATIVES };
  }
  if (NOT_PASSED_RESOLVES_TO_FAIL.test(text)) {
    return { key: 'fail', kind: 'resolved', passAlternatives: FAIL_DECOYS };
  }
  if (NEEDS_SCALE_CHECK.test(text)) {
    const alternatives = ENGLISH_FAIL.test(text) ? ENGLISH_ALTERNATIVES : NORWEGIAN_ALTERNATIVES;
    return { kind: 'scaleCheck', passAlternatives: alternatives };
  }
  if (isLetterGrade(text)) {
    return { key: text, kind: 'resolved', passAlternatives: NORWEGIAN_ALTERNATIVES };
  }
  return null;
}

export const studentwebVocabulary: GradeVocabulary = {
  classifyGradeText,
  defaultPassAlternatives: NORWEGIAN_ALTERNATIVES,
  passKeyForScaleLabel,
};

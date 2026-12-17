import { isLetterGrade } from './card-model';
import type { CardKey, GradeVocabulary, PassKey } from './card-model';

export interface Wheel {
  readonly finalKey: CardKey | null;
  readonly passAlternatives: readonly PassKey[];
}

export function wheelFromScaleLabels(
  labels: readonly string[] | null,
  fallbackAlternatives: readonly PassKey[],
  vocabulary: GradeVocabulary,
): Wheel {
  const scale = labels ?? [];
  const scalePassKeys = scale
    .map((label) => vocabulary.passKeyForScaleLabel(label))
    .filter((key): key is PassKey => key !== null);
  if (scale.some((label) => isLetterGrade(label.trim()))) {
    return { finalKey: 'F', passAlternatives: fallbackAlternatives };
  }
  if (scalePassKeys.length > 0) {
    return { finalKey: 'fail', passAlternatives: scalePassKeys };
  }
  return { finalKey: 'F', passAlternatives: fallbackAlternatives };
}

export async function resolveWheel(
  vocabulary: GradeVocabulary,
  realGrade: string,
  loadLabels: () => Promise<readonly string[] | null>,
): Promise<Wheel> {
  const classification = vocabulary.classifyGradeText(realGrade);
  if (classification === null) {
    return { finalKey: null, passAlternatives: vocabulary.defaultPassAlternatives };
  }
  if (classification.kind === 'resolved') {
    return { finalKey: classification.key, passAlternatives: classification.passAlternatives };
  }
  const labels = await loadLabels().catch(() => null);
  return wheelFromScaleLabels(labels, classification.passAlternatives, vocabulary);
}

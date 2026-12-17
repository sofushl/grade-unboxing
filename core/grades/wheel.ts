import { isLetterGrade, UNKNOWN_KEY } from './card-model';
import type { CardKey, GradeVocabulary, PassKey } from './card-model';

export interface Wheel {
  readonly finalKey: CardKey;
  readonly passAlternatives: readonly PassKey[];
}

function letterWheel(alternatives: readonly PassKey[]): Wheel {
  return { finalKey: 'F', passAlternatives: alternatives };
}

function passKeysOf(labels: readonly string[], vocabulary: GradeVocabulary): PassKey[] {
  return labels.flatMap((label) => {
    const key = vocabulary.passKeyForScaleLabel(label);
    return key === null ? [] : [key];
  });
}

export function wheelFromScaleLabels(
  labels: readonly string[] | null,
  fallbackAlternatives: readonly PassKey[],
  vocabulary: GradeVocabulary,
): Wheel {
  const scale = labels ?? [];
  if (scale.some((label) => isLetterGrade(label.trim()))) {
    return letterWheel(fallbackAlternatives);
  }
  const passKeys = passKeysOf(scale, vocabulary);
  return passKeys.length > 0
    ? { finalKey: 'fail', passAlternatives: passKeys }
    : letterWheel(fallbackAlternatives);
}

export async function resolveWheel(
  vocabulary: GradeVocabulary,
  realGrade: string,
  loadLabels: () => Promise<readonly string[] | null>,
): Promise<Wheel> {
  const classification = vocabulary.classifyGradeText(realGrade);
  if (classification === null) {
    return { finalKey: UNKNOWN_KEY, passAlternatives: vocabulary.defaultPassAlternatives };
  }
  if (classification.kind === 'resolved') {
    return { finalKey: classification.key, passAlternatives: classification.passAlternatives };
  }
  const labels = await loadLabels().catch(() => null);
  return wheelFromScaleLabels(labels, classification.passAlternatives, vocabulary);
}

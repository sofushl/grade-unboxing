import {
  classifyGradeText,
  isLetterGrade,
  NORWEGIAN_PASS_ALTERNATIVES,
  passKeyForScaleLabel,
} from './grades';
import type { CardKey, PassKey } from './grades';

export interface Wheel {
  readonly finalKey: CardKey | null;
  readonly passAlternatives: readonly PassKey[];
}

export function wheelFromScaleLabels(
  labels: readonly string[] | null,
  fallbackAlternatives: readonly PassKey[],
): Wheel {
  const scalePassKeys = (labels ?? [])
    .map((label) => passKeyForScaleLabel(label))
    .filter((key): key is PassKey => key !== null);
  const hasLetter = (labels ?? []).some((label) => isLetterGrade(label.trim()));
  if (hasLetter) {
    return { finalKey: 'F', passAlternatives: fallbackAlternatives };
  }
  if (scalePassKeys.length > 0) {
    return { finalKey: 'fail', passAlternatives: scalePassKeys };
  }
  return { finalKey: 'F', passAlternatives: fallbackAlternatives };
}

export async function resolveWheel(
  realGrade: string,
  loadLabels: () => Promise<readonly string[] | null>,
): Promise<Wheel> {
  const classification = classifyGradeText(realGrade);
  if (classification === null) {
    return { finalKey: null, passAlternatives: NORWEGIAN_PASS_ALTERNATIVES };
  }
  if (classification.kind === 'resolved') {
    return { finalKey: classification.key, passAlternatives: classification.passAlternatives };
  }
  const labels = await loadLabels().catch(() => null);
  return wheelFromScaleLabels(labels, classification.passAlternatives);
}

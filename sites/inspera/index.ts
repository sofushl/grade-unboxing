import type { GradeSite } from '../../core/site';
import { studentwebArtworkUrl } from '../studentweb/artwork';
import { studentwebVocabulary } from '../studentweb/grade-vocabulary';
import { GRADE_CLASS } from './wrap-grade';

async function noScaleLabels(): Promise<string[] | null> {
  const labels: string[] | null = await Promise.resolve(null);
  return labels;
}

export const inspera: GradeSite = {
  artworkUrl: studentwebArtworkUrl,
  gradeSelector: `span.${GRADE_CLASS}`,
  loadScaleLabels: noScaleLabels,
  vocabulary: studentwebVocabulary,
};

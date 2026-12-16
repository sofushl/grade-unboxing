import type { GradeSite } from '../../core/site';
import { studentwebArtworkUrl } from './artwork';
import { studentwebVocabulary } from './grade-vocabulary';
import { fetchScaleLabels } from './scale-request';

const RESULT_ROW_SELECTOR = '.col6Resultat';
const SCALE_BUTTON_SELECTOR = 'button.statistikkButton';

async function loadScaleLabels(span: HTMLElement): Promise<string[] | null> {
  const statsButton =
    span
      .closest<HTMLElement>(RESULT_ROW_SELECTOR)
      ?.querySelector<HTMLButtonElement>(SCALE_BUTTON_SELECTOR) ?? null;
  if (!statsButton) {
    return null;
  }
  const labels = await fetchScaleLabels(statsButton);
  return labels;
}

export const studentweb: GradeSite = {
  artworkUrl: studentwebArtworkUrl,
  gradeSelector: '.col6Resultat .infoLinje span',
  loadScaleLabels,
  vocabulary: studentwebVocabulary,
};

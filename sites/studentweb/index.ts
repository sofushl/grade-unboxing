import type { GradeSite } from '../../core/site';
import { studentwebArtworkUrl } from './artwork';
import { studentwebVocabulary } from './grade-vocabulary';
import { fetchScaleLabels } from './scale-request';

const ROW_SELECTOR = '.col6Resultat';
const STATS_BUTTON_SELECTOR = 'button.statistikkButton';

async function scaleLabelsFor(span: HTMLElement): Promise<string[] | null> {
  const row = span.closest<HTMLElement>(ROW_SELECTOR);
  const button = row?.querySelector<HTMLButtonElement>(STATS_BUTTON_SELECTOR);
  if (!button) {
    return null;
  }
  const labels = await fetchScaleLabels(button);
  return labels;
}

export const studentweb: GradeSite = {
  artworkUrl: studentwebArtworkUrl,
  gradeSelector: '.col6Resultat .infoLinje span',
  loadScaleLabels: scaleLabelsFor,
  vocabulary: studentwebVocabulary,
};

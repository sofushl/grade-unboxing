import type { GradeSite } from '../site';
import { CaseRoll } from './case-roll';
import OVERLAY_HTML from './overlay.html?raw';
import { CaseSound } from './sound';
import { resolveWheel } from '../grades/wheel';

interface PlayCaseInput {
  readonly overlay: HTMLElement;
  readonly site: GradeSite;
  readonly span: HTMLElement;
  readonly realGrade: string;
  readonly sound: CaseSound;
  readonly onEscape: (event: KeyboardEvent) => void;
}

function createOverlay(): HTMLElement {
  const template = document.createElement('template');
  template.innerHTML = OVERLAY_HTML;
  const overlay = template.content.firstElementChild;
  if (!(overlay instanceof HTMLElement)) {
    throw new TypeError('Grade Unboxing: invalid overlay template');
  }
  return overlay;
}

async function playCase({
  onEscape,
  overlay,
  realGrade,
  site,
  sound,
  span,
}: PlayCaseInput): Promise<void> {
  try {
    const loadLabels = async (): Promise<string[] | null> => {
      const labels = await site.loadScaleLabels(span);
      return labels;
    };
    const wheel = await resolveWheel(site.vocabulary, realGrade, loadLabels);
    document.removeEventListener('keydown', onEscape);
    if (!overlay.isConnected) {
      sound.dispose();
      return;
    }
    const roll = new CaseRoll({
      artworkUrl: site.artworkUrl,
      overlay,
      realGrade,
      sound,
      span,
      wheel,
    });
    roll.start();
  } catch (error) {
    document.removeEventListener('keydown', onEscape);
    overlay.remove();
    sound.dispose();
    throw error;
  }
}

export function openCase(site: GradeSite, span: HTMLElement, realGrade: string): void {
  if (document.querySelector('.case-overlay')) {
    return;
  }

  const overlay = createOverlay();
  document.body.append(overlay);

  const onEscape = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      document.removeEventListener('keydown', onEscape);
      overlay.remove();
    }
  };
  document.addEventListener('keydown', onEscape);

  void playCase({
    onEscape,
    overlay,
    realGrade,
    site,
    sound: new CaseSound(),
    span,
  });
}

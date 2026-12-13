import { CaseRoll } from './case-roll';
import { CaseSound } from './sound';
import { resolveWheel } from './wheel';

const OVERLAY_HTML =
  '<div class="gu-panel" role="dialog" aria-modal="true" aria-labelledby="gu-title">' +
  '<div class="gu-title" id="gu-title">Unboxing...</div>' +
  '<div class="gu-stage"><div class="gu-rail"></div></div>' +
  '<div class="gu-controls"><button class="gu-skip" type="button">Reveal</button></div>' +
  '</div>';

interface PlayCaseInput {
  readonly overlay: HTMLElement;
  readonly span: HTMLElement;
  readonly realGrade: string;
  readonly sound: CaseSound;
  readonly onEscape: (event: KeyboardEvent) => void;
}

async function playCase({
  onEscape,
  overlay,
  span,
  realGrade,
  sound,
}: PlayCaseInput): Promise<void> {
  try {
    const wheel = await resolveWheel(span, realGrade);
    document.removeEventListener('keydown', onEscape);
    if (!overlay.isConnected) {
      sound.dispose();
      return;
    }
    const roll = new CaseRoll({ overlay, realGrade, sound, span, wheel });
    roll.start();
  } catch (error) {
    document.removeEventListener('keydown', onEscape);
    overlay.remove();
    sound.dispose();
    throw error;
  }
}

export function openCase(span: HTMLElement, realGrade: string): void {
  if (document.querySelector('.gu-overlay')) {
    return;
  }

  const overlay = document.createElement('div');
  overlay.className = 'gu-overlay';
  overlay.innerHTML = OVERLAY_HTML;
  document.body.append(overlay);

  const onEscape = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      document.removeEventListener('keydown', onEscape);
      overlay.remove();
    }
  };
  document.addEventListener('keydown', onEscape);

  void playCase({ onEscape, overlay, realGrade, sound: new CaseSound(), span });
}

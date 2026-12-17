import type { GradeSite } from '../site';
import { CaseRollAnimation } from './roll-animation';
import { CaseSound } from './sound-effects';
import OVERLAY_HTML from './templates/overlay.html?raw';
import { resolveWheel } from '../grades/wheel';

const OVERLAY_SELECTOR = '.case-overlay';
const DIALOG_SELECTOR = '.case-dialog';
const SKIP_SELECTOR = '.case-skip-button';

function buildOverlay(): HTMLElement {
  const template = document.createElement('template');
  template.innerHTML = OVERLAY_HTML;
  const root = template.content.firstElementChild;
  if (!(root instanceof HTMLElement)) {
    throw new TypeError('Grade Unboxing: invalid overlay template');
  }
  return root;
}

function onSessionKey(event: KeyboardEvent, session: AbortController, overlay: HTMLElement): void {
  if (event.key === 'Escape') {
    session.abort();
  } else if (event.key === 'Tab') {
    event.preventDefault();
    overlay.querySelector<HTMLElement>(SKIP_SELECTOR)?.focus();
  }
}

function focusTargetOf(span: HTMLElement): HTMLElement | null {
  return span.shadowRoot?.querySelector<HTMLElement>('button') ?? null;
}

interface CaseRun {
  readonly sound: CaseSound;
  readonly site: GradeSite;
  readonly span: HTMLElement;
  readonly realGrade: string;
  readonly overlay: HTMLElement;
  readonly session: AbortController;
}

async function playCase({
  overlay,
  realGrade,
  session,
  site,
  sound,
  span,
}: CaseRun): Promise<void> {
  try {
    const loadLabels = async (): Promise<string[] | null> => {
      const labels = await site.loadScaleLabels(span);
      return labels;
    };
    const wheel = await resolveWheel(site.vocabulary, realGrade, loadLabels);
    if (session.signal.aborted) {
      return;
    }
    new CaseRollAnimation({
      artworkUrl: (key): string => site.artworkUrl(key),
      overlay,
      realGrade,
      session,
      sound,
      span,
      wheel,
    }).start();
  } catch (error) {
    session.abort();
    throw error;
  }
}

export function openCaseOverlay(site: GradeSite, span: HTMLElement, realGrade: string): void {
  if (document.querySelector(OVERLAY_SELECTOR)) {
    return;
  }
  const session = new AbortController();
  const sound = new CaseSound();
  const overlay = buildOverlay();
  const focusBack = focusTargetOf(span);
  document.body.append(overlay);
  overlay.querySelector<HTMLElement>(DIALOG_SELECTOR)?.focus();

  session.signal.addEventListener(
    'abort',
    () => {
      sound.dispose();
      overlay.remove();
      focusBack?.focus();
    },
    { once: true },
  );
  document.addEventListener(
    'keydown',
    (event) => {
      onSessionKey(event, session, overlay);
    },
    { signal: session.signal },
  );

  void playCase({ overlay, realGrade, session, site, sound, span });
}

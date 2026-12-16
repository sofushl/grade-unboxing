import { openCase } from '../animation/case-animation';
import type { GradeSite } from '../site';
import OPEN_BUTTON_CSS from './open-button.css?raw';

const PROCESSED_ATTRIBUTE = 'gradeMarked';

function keepClasses(span: HTMLElement, classes: readonly string[]): void {
  if (classes.length === 0) {
    return;
  }
  const restore = (): void => {
    for (const name of classes) {
      if (!span.classList.contains(name)) {
        span.classList.add(name);
      }
    }
  };
  restore();
  new MutationObserver(restore).observe(span, { attributeFilter: ['class'], attributes: true });
}

function replaceGrade(site: GradeSite, span: HTMLElement): void {
  if (typeof span.dataset[PROCESSED_ATTRIBUTE] === 'string') {
    return;
  }
  const realGrade = span.textContent.trim();
  if (realGrade === '') {
    return;
  }
  span.dataset[PROCESSED_ATTRIBUTE] = 'true';

  const pageClasses = [...span.classList];
  span.replaceChildren();
  keepClasses(span, pageClasses);

  const root = span.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = OPEN_BUTTON_CSS;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Open case';
  button.title = 'Open case to reveal grade';
  button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    openCase(site, span, realGrade);
  });
  root.append(style, button, document.createElement('slot'));
}

export function observeGrades(site: GradeSite): void {
  const scan = (): void => {
    for (const span of document.querySelectorAll<HTMLElement>(site.gradeSelector)) {
      replaceGrade(site, span);
    }
  };

  let scanScheduled = false;
  const scheduleScan = (): void => {
    if (scanScheduled) {
      return;
    }
    scanScheduled = true;
    requestAnimationFrame(() => {
      scanScheduled = false;
      scan();
    });
  };

  scan();
  new MutationObserver(scheduleScan).observe(document.body, {
    characterData: true,
    childList: true,
    subtree: true,
  });
}

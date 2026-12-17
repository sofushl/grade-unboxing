import { openCaseOverlay } from '../animation/case-overlay';
import { missingClasses } from './page-classes';
import type { GradeSite } from '../site';
import OPEN_BUTTON_CSS from './styles/open-button.css?raw';

const MARKED_ATTRIBUTE = 'gradeMarked';
const WATCH_OPTIONS: MutationObserverInit = {
  characterData: true,
  childList: true,
  subtree: true,
};

function isInsideOverlay(node: Node): boolean {
  return node instanceof Element && node.closest('.case-overlay') !== null;
}

function keepPageClasses(span: HTMLElement, classes: readonly string[]): void {
  if (classes.length === 0) {
    return;
  }
  const restoreClasses = (): void => {
    for (const name of missingClasses(classes, span.classList)) {
      span.classList.add(name);
    }
  };
  restoreClasses();
  new MutationObserver(restoreClasses).observe(span, {
    attributeFilter: ['class'],
    attributes: true,
  });
}

function buildOpenButton(site: GradeSite, span: HTMLElement, realGrade: string): HTMLElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Open case';
  button.title = 'Open case to reveal grade';
  button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    openCaseOverlay(site, span, realGrade);
  });
  return button;
}

function markSpan(site: GradeSite, span: HTMLElement): void {
  if (typeof span.dataset[MARKED_ATTRIBUTE] === 'string') {
    return;
  }
  const realGrade = span.textContent.trim();
  if (realGrade === '') {
    return;
  }
  span.dataset[MARKED_ATTRIBUTE] = 'true';

  const pageClasses = [...span.classList];
  span.replaceChildren();
  keepPageClasses(span, pageClasses);

  const shadow = span.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = OPEN_BUTTON_CSS;
  shadow.append(style, buildOpenButton(site, span, realGrade), document.createElement('slot'));
}

export class GradeWatcher {
  private readonly site: GradeSite;
  private frameId: number | null = null;

  public constructor(site: GradeSite) {
    this.site = site;
  }

  public start(): void {
    this.markAllGrades();
    new MutationObserver((mutations) => {
      if (mutations.some((mutation) => !isInsideOverlay(mutation.target))) {
        this.scheduleScan();
      }
    }).observe(document.body, WATCH_OPTIONS);
  }

  private markAllGrades(): void {
    for (const span of document.querySelectorAll<HTMLElement>(this.site.gradeSelector)) {
      markSpan(this.site, span);
    }
  }

  private scheduleScan(): void {
    if (this.frameId !== null) {
      return;
    }
    this.frameId = requestAnimationFrame(() => {
      this.frameId = null;
      this.markAllGrades();
    });
  }
}

export function observeGrades(site: GradeSite): void {
  new GradeWatcher(site).start();
}

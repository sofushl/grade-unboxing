import { openCaseOverlay } from '../animation/case-overlay';
import { missingClasses } from './page-classes';
import type { GradeSite } from '../site';
import OPEN_BUTTON_CSS from './styles/open-button.css?raw';

const MARKED_ATTRIBUTE = 'gradeMarked';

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

function gradeSpansIn(site: GradeSite, node: Node): HTMLElement[] {
  if (!(node instanceof Element)) {
    return [];
  }
  const nested = [...node.querySelectorAll<HTMLElement>(site.gradeSelector)];
  const isSpan = node instanceof HTMLElement && node.matches(site.gradeSelector);
  return isSpan ? [node, ...nested] : nested;
}

function changedSpans(site: GradeSite, mutation: MutationRecord): HTMLElement[] {
  const { target } = mutation;
  const element = target instanceof Element ? target : target.parentElement;
  const owner = element?.closest<HTMLElement>(site.gradeSelector) ?? null;
  const added = [...mutation.addedNodes].flatMap((node) => gradeSpansIn(site, node));
  return owner ? [owner, ...added] : added;
}

function markChanged(site: GradeSite, mutations: readonly MutationRecord[]): void {
  for (const mutation of mutations) {
    if (!isInsideOverlay(mutation.target)) {
      for (const span of changedSpans(site, mutation)) {
        markSpan(site, span);
      }
    }
  }
}

export function observeGrades(site: GradeSite): void {
  for (const span of document.querySelectorAll<HTMLElement>(site.gradeSelector)) {
    markSpan(site, span);
  }
  new MutationObserver((mutations) => {
    markChanged(site, mutations);
  }).observe(document.body, { characterData: true, childList: true, subtree: true });
}

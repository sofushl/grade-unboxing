import { openCaseOverlay } from '../animation/case-overlay';
import { missingClasses } from './page-classes';
import type { GradeSite } from '../site';
import OPEN_BUTTON_CSS from './styles/open-button.css?raw';

const MARK = 'gradeMarked';
const OVERLAY_SELECTOR = '.case-overlay';

function isInOverlay(node: Node): boolean {
  return node instanceof Element && node.closest(OVERLAY_SELECTOR) !== null;
}

function pinClasses(span: HTMLElement, pinned: readonly string[]): void {
  if (pinned.length === 0) {
    return;
  }
  const restore = (): void => {
    for (const name of missingClasses(pinned, span.classList)) {
      span.classList.add(name);
    }
  };
  restore();
  new MutationObserver(restore).observe(span, { attributeFilter: ['class'], attributes: true });
}

function buildOpenButton(site: GradeSite, span: HTMLElement, grade: string): HTMLElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Open case';
  button.title = 'Open case to reveal grade';
  button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    openCaseOverlay(site, span, grade);
  });
  return button;
}

function markSpan(site: GradeSite, span: HTMLElement): void {
  if (typeof span.dataset[MARK] === 'string') {
    return;
  }
  const grade = span.textContent.trim();
  if (grade === '') {
    return;
  }
  span.dataset[MARK] = 'true';

  const pinned = [...span.classList];
  span.replaceChildren();
  pinClasses(span, pinned);

  const root = span.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = OPEN_BUTTON_CSS;
  root.append(style, buildOpenButton(site, span, grade), document.createElement('slot'));
}

function spansWithin(site: GradeSite, node: Node): HTMLElement[] {
  if (!(node instanceof Element)) {
    return [];
  }
  const descendants = [...node.querySelectorAll<HTMLElement>(site.gradeSelector)];
  const self = node instanceof HTMLElement && node.matches(site.gradeSelector);
  return self ? [node, ...descendants] : descendants;
}

function spansTouchedBy(site: GradeSite, mutation: MutationRecord): HTMLElement[] {
  const { target } = mutation;
  const element = target instanceof Element ? target : target.parentElement;
  const owner = element?.closest<HTMLElement>(site.gradeSelector) ?? null;
  const added = [...mutation.addedNodes].flatMap((node) => spansWithin(site, node));
  return owner ? [owner, ...added] : added;
}

function handleMutations(site: GradeSite, mutations: readonly MutationRecord[]): void {
  for (const mutation of mutations) {
    if (!isInOverlay(mutation.target)) {
      for (const span of spansTouchedBy(site, mutation)) {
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
    handleMutations(site, mutations);
  }).observe(document.body, { characterData: true, childList: true, subtree: true });
}

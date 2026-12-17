import { findInsperaGrade } from './grade-text';

export const GRADE_CLASS = 'inspera-grade';

const GRADE_BOX_SELECTOR = 'section.html-editor-section';
const TEXT_CONTAINER_SELECTOR = '.html-content';
const REVEALED_CLASS = 'grade-revealed';
const COVERED_FLAG = 'gradeCovered';
const UNKNOWN_TEXT = '?';

function gradeTextOf(box: HTMLElement): string {
  return findInsperaGrade(box.textContent)?.grade ?? UNKNOWN_TEXT;
}

function revealWhenSpinDone(cover: HTMLElement, reveal: () => void): void {
  const observer = new MutationObserver(() => {
    if (cover.classList.contains(REVEALED_CLASS)) {
      observer.disconnect();
      reveal();
    }
  });
  observer.observe(cover, { attributeFilter: ['class'], attributes: true });
}

function buildCover(grade: string): HTMLElement {
  const cover = document.createElement('span');
  cover.className = GRADE_CLASS;
  cover.textContent = grade;
  cover.style.cssText = 'position: absolute; inset: 0; background: #fff; visibility: visible;';
  return cover;
}

function coverBox(box: HTMLElement): void {
  const container = box.querySelector<HTMLElement>(TEXT_CONTAINER_SELECTOR) ?? box;
  const grade = gradeTextOf(box);
  const text = document.createElement('div');
  text.append(...container.childNodes);
  text.style.cssText = 'position: relative; visibility: hidden;';
  const cover = buildCover(grade);
  revealWhenSpinDone(cover, () => {
    text.style.visibility = 'visible';
    cover.style.visibility = 'hidden';
  });
  text.append(cover);
  container.append(text);
  box.dataset[COVERED_FLAG] = 'true';
}

function coverNewBoxes(): void {
  const box = document.querySelector<HTMLElement>(GRADE_BOX_SELECTOR);
  if (box !== null && !(COVERED_FLAG in box.dataset) && box.textContent.trim() !== '') {
    coverBox(box);
  }
}

export function coverInsperaGradeBox(): void {
  coverNewBoxes();
  new MutationObserver(coverNewBoxes).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
}

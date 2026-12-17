import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const CARD_DIR = path.join(import.meta.dirname, '..', 'public', 'assets', 'grades');

export interface GradeCard {
  readonly name: string;
  readonly fill: string;
  readonly symbol: string;
}

export const GRADE_CARDS: readonly GradeCard[] = [
  { fill: '#f5b82e', name: 'A', symbol: 'A' },
  { fill: '#ef4444', name: 'B', symbol: 'B' },
  { fill: '#c46fd6', name: 'C', symbol: 'C' },
  { fill: '#5a8ee6', name: 'D', symbol: 'D' },
  { fill: '#4fb8cc', name: 'E', symbol: 'E' },
  { fill: '#9fb4ca', name: 'F', symbol: 'F' },
  { fill: '#94a3b8', name: 'fail', symbol: 'F' },
  { fill: '#14c653', name: 'passApproved', symbol: 'A' },
  { fill: '#f59e0b', name: 'passB', symbol: 'B' },
  { fill: '#f59e0b', name: 'passGreidd', symbol: 'G' },
  { fill: '#14c653', name: 'passG', symbol: 'G' },
  { fill: '#f59e0b', name: 'passP', symbol: 'P' },
  { fill: '#f8fafc', name: 'unknown', symbol: '?' },
];

export function gradeCardSvg({ fill, symbol }: GradeCard): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="14" fill="${fill}"/><text x="50%" y="70%" fill="#021124" font-size="110" font-family="Arial, Helvetica, sans-serif" text-anchor="middle">${symbol}</text></svg>`;
}

export async function writeGradeCards(cardDir: string = CARD_DIR): Promise<void> {
  await mkdir(cardDir, { recursive: true });
  await Promise.all(
    GRADE_CARDS.map(async (card) => {
      await writeFile(path.join(cardDir, `grade-${card.name}.svg`), gradeCardSvg(card));
    }),
  );
}

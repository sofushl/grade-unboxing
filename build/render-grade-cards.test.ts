import { describe, expect, test } from 'bun:test';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { GRADE_CARDS, gradeCardSvg, writeGradeCards } from './render-grade-cards';

describe('gradeCardSvg', () => {
  test('puts the fill and symbol into the card template', () => {
    expect(gradeCardSvg({ fill: '#ef4444', name: 'B', symbol: 'B' })).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="14" fill="#ef4444"/><text x="50%" y="70%" fill="#021124" font-size="110" font-family="Arial, Helvetica, sans-serif" text-anchor="middle">B</text></svg>',
    );
  });

  test('gives the unknown card a question mark', () => {
    const unknown = GRADE_CARDS.find((card) => card.name === 'unknown');
    expect(unknown?.symbol).toBe('?');
  });
});

describe('renderGradeCards', () => {
  test('writes one card per grade name into assets/grades', async () => {
    const outDir = await mkdtemp(path.join(tmpdir(), 'grade-cards-'));
    try {
      await writeGradeCards(path.join(outDir, 'assets', 'grades'));
      const written = await readdir(path.join(outDir, 'assets', 'grades'));
      expect(written.toSorted()).toEqual(
        GRADE_CARDS.map((card) => `grade-${card.name}.svg`).toSorted(),
      );
      const unknown = await readFile(
        path.join(outDir, 'assets', 'grades', 'grade-unknown.svg'),
        'utf8',
      );
      expect(unknown).toBe(gradeCardSvg({ fill: '#f8fafc', name: 'unknown', symbol: '?' }));
    } finally {
      await rm(outDir, { force: true, recursive: true });
    }
  });
});

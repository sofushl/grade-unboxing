import { describe, expect, test } from 'bun:test';
import { findInsperaGrade } from './grade-text';

describe('findInsperaGrade', () => {
  test('finds a grade letter among any surrounding text', () => {
    expect(findInsperaGrade('Score: 70 Grade: B Explanation follows')?.grade).toBe('B');
    expect(findInsperaGrade('Besvarelsen ble vurdert til D med følgende')?.grade).toBe('D');
    expect(findInsperaGrade('Resultat C.')?.grade).toBe('C');
  });

  test('reads stryk as F', () => {
    expect(findInsperaGrade('Resultat: stryk')?.grade).toBe('F');
    expect(findInsperaGrade('Stryk')?.grade).toBe('F');
  });

  test('takes the first grade when several are present', () => {
    expect(findInsperaGrade('A ... C ... E')?.grade).toBe('A');
  });

  test('returns offsets that cover the matched token', () => {
    const text = 'Resultat: stryk med';
    const match = findInsperaGrade(text);
    expect(text.slice(match?.start, match?.end)).toBe('stryk');
  });

  test('ignores letters that are part of a word', () => {
    expect(findInsperaGrade('Dette er et eksempel')).toBeNull();
  });

  test('returns null when there is no grade', () => {
    expect(findInsperaGrade('')).toBeNull();
    expect(findInsperaGrade('Ingen karakter enda')).toBeNull();
  });
});

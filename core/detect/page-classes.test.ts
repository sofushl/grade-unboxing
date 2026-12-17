import { describe, expect, test } from 'bun:test';
import { missingClasses } from './page-classes';

describe('missingClasses', () => {
  test('returns nothing when every wanted class is present', () => {
    expect(missingClasses(['a', 'b'], ['a', 'b', 'grade-revealed'])).toEqual([]);
  });

  test('returns only the classes that were removed', () => {
    expect(missingClasses(['a', 'b'], ['b'])).toEqual(['a']);
  });

  test('returns nothing when no class is wanted', () => {
    expect(missingClasses([], ['a'])).toEqual([]);
  });
});

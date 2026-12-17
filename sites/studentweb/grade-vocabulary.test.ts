import { describe, expect, test } from 'bun:test';
import { isLetterGrade, isPassFailKey, isPassKey } from '../../core/grades/card-model';
import { artworkPath } from './artwork';
import { studentwebVocabulary } from './grade-vocabulary';

const NORWEGIAN = ['passB'];
const ENGLISH = ['passApproved', 'passP'];
const FAIL_DECOYS = ['passG'];

function resolvedKey(text: string): string | null {
  const classification = studentwebVocabulary.classifyGradeText(text);
  return classification?.kind === 'resolved' ? classification.key : null;
}

describe('classifyGradeText', () => {
  test('resolves letter grades', () => {
    expect(studentwebVocabulary.classifyGradeText('A')).toEqual({
      key: 'A',
      kind: 'resolved',
      passAlternatives: NORWEGIAN,
    });
  });

  test('resolves Norwegian pass text, ignoring case and extra whitespace', () => {
    expect(studentwebVocabulary.classifyGradeText('  Bestått  ')).toEqual({
      key: 'passB',
      kind: 'resolved',
      passAlternatives: NORWEGIAN,
    });
  });

  test('resolves Nynorsk and English pass text to their card keys', () => {
    expect(resolvedKey('godkjend')).toBe('passG');
    expect(resolvedKey('Passed')).toBe('passP');
    expect(resolvedKey('Approved')).toBe('passApproved');
  });

  test('resolves "ikke godkjent" to fail with godkjent pass alternatives', () => {
    expect(studentwebVocabulary.classifyGradeText('Ikke godkjent')).toEqual({
      key: 'fail',
      kind: 'resolved',
      passAlternatives: FAIL_DECOYS,
    });
    expect(studentwebVocabulary.classifyGradeText('ikkje godkjend')).toEqual({
      key: 'fail',
      kind: 'resolved',
      passAlternatives: FAIL_DECOYS,
    });
  });

  test('asks for a scale check on ambiguous fail text', () => {
    expect(studentwebVocabulary.classifyGradeText('stryk')).toEqual({
      kind: 'scaleCheck',
      passAlternatives: NORWEGIAN,
    });
    expect(studentwebVocabulary.classifyGradeText('Ikkje greidd')).toEqual({
      kind: 'scaleCheck',
      passAlternatives: NORWEGIAN,
    });
    expect(studentwebVocabulary.classifyGradeText('Failed')).toEqual({
      kind: 'scaleCheck',
      passAlternatives: ENGLISH,
    });
  });

  test('returns null for unknown text', () => {
    expect(studentwebVocabulary.classifyGradeText('hello')).toBeNull();
    expect(studentwebVocabulary.classifyGradeText('')).toBeNull();
  });
});

describe('passKeyForScaleLabel', () => {
  test('maps a known label to its pass key', () => {
    expect(studentwebVocabulary.passKeyForScaleLabel('Greidd')).toBe('passGreidd');
  });

  test('returns null for an unknown label', () => {
    expect(studentwebVocabulary.passKeyForScaleLabel('nope')).toBeNull();
  });
});

describe('card model helpers', () => {
  test('isLetterGrade accepts only the six letters', () => {
    expect(isLetterGrade('C')).toBe(true);
    expect(isLetterGrade('G')).toBe(false);
  });

  test('isPassKey and isPassFailKey distinguish pass, fail and letters', () => {
    expect(isPassKey('passB')).toBe(true);
    expect(isPassKey('fail')).toBe(false);
    expect(isPassFailKey('fail')).toBe(true);
    expect(isPassFailKey('B')).toBe(false);
  });

  test('artworkPath maps each card key to its artwork file', () => {
    expect(artworkPath('A')).toBe('/assets/grades/grade-A.svg');
    expect(artworkPath('passGreidd')).toBe('/assets/grades/grade-passGreidd.svg');
  });
});

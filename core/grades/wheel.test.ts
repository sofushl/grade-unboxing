import { describe, expect, test } from 'bun:test';
import type { GradeVocabulary } from './card-model';
import { resolveWheel, wheelFromScaleLabels } from './wheel';

const DEFAULTS = ['passB'];

const vocabulary: GradeVocabulary = {
  classifyGradeText: (text) => {
    if (text === 'Known') {
      return { key: 'passB', kind: 'resolved', passAlternatives: DEFAULTS };
    }
    if (text === 'Unclear') {
      return { kind: 'scaleCheck', passAlternatives: DEFAULTS };
    }
    return null;
  },
  defaultPassAlternatives: DEFAULTS,
  passKeyForScaleLabel: (label) => (label === 'Greidd' ? 'passGreidd' : null),
};

function loader(labels: string[] | null): () => Promise<string[] | null> {
  return async () => {
    await Promise.resolve();
    return labels;
  };
}

function failingLoader(): () => Promise<string[] | null> {
  return async () => {
    await Promise.resolve();
    throw new Error('not loaded');
  };
}

describe('wheelFromScaleLabels', () => {
  test('falls back to the A-F wheel landing on F when the scale could not be loaded', () => {
    expect(wheelFromScaleLabels(null, DEFAULTS, vocabulary)).toEqual({
      finalKey: 'F',
      passAlternatives: DEFAULTS,
    });
  });

  test('lands on F when the scale is A-F', () => {
    expect(wheelFromScaleLabels(['A', 'B', 'C', 'D', 'E', 'F'], ['x'], vocabulary)).toEqual({
      finalKey: 'F',
      passAlternatives: ['x'],
    });
  });

  test('ignores surrounding whitespace in letter labels', () => {
    expect(wheelFromScaleLabels([' F '], DEFAULTS, vocabulary).finalKey).toBe('F');
  });

  test('lands on fail and uses the pass keys of the scale', () => {
    expect(wheelFromScaleLabels(['Greidd', 'Other'], DEFAULTS, vocabulary)).toEqual({
      finalKey: 'fail',
      passAlternatives: ['passGreidd'],
    });
  });

  test('falls back to the A-F wheel when no label is known', () => {
    expect(wheelFromScaleLabels(['Unknown'], ['passP'], vocabulary)).toEqual({
      finalKey: 'F',
      passAlternatives: ['passP'],
    });
  });

  test('falls back to the A-F wheel for an empty label list', () => {
    expect(wheelFromScaleLabels([], DEFAULTS, vocabulary)).toEqual({
      finalKey: 'F',
      passAlternatives: DEFAULTS,
    });
  });
});

describe('resolveWheel', () => {
  test('uses the grade text without loading the scale when the text is resolved', async () => {
    expect(await resolveWheel(vocabulary, 'Known', failingLoader())).toEqual({
      finalKey: 'passB',
      passAlternatives: DEFAULTS,
    });
  });

  test('lands on the unknown card when the grade text is unknown', async () => {
    expect(await resolveWheel(vocabulary, 'Other', failingLoader())).toEqual({
      finalKey: 'unknown',
      passAlternatives: DEFAULTS,
    });
  });

  test('decides the wheel from the loaded scale when the grade needs a scale check', async () => {
    expect(await resolveWheel(vocabulary, 'Unclear', loader(['Greidd']))).toEqual({
      finalKey: 'fail',
      passAlternatives: ['passGreidd'],
    });
  });

  test('falls back to the A-F wheel when the scale cannot be loaded', async () => {
    expect(await resolveWheel(vocabulary, 'Unclear', failingLoader())).toEqual({
      finalKey: 'F',
      passAlternatives: DEFAULTS,
    });
  });
});

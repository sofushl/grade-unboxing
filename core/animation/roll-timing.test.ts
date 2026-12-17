import { describe, expect, test } from 'bun:test';
import { endStepDuration, slideDuration, stepDelay } from './roll-timing';

describe('stepDelay', () => {
  test('starts fast and ends at the end step', () => {
    expect(stepDelay(0, 45, 450)).toBe(40);
    expect(stepDelay(44, 45, 450)).toBe(450);
  });

  test('never gets faster as the roll goes on', () => {
    const delays = Array.from({ length: 45 }, (_, step) => stepDelay(step, 45, 450));
    expect(delays).toEqual(delays.toSorted((a, b) => a - b));
  });
});

describe('endStepDuration', () => {
  test('stays between 400 and 500 ms', () => {
    expect(endStepDuration(0)).toBe(400);
    expect(endStepDuration(1)).toBe(500);
  });
});

describe('slideDuration', () => {
  test('keeps the slide between 60 and 220 ms', () => {
    expect(slideDuration(10)).toBe(60);
    expect(slideDuration(1000)).toBe(220);
    expect(slideDuration(100)).toBe(80);
  });
});

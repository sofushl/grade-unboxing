const FAST_STEP_MS = 40;
const MIN_END_STEP_MS = 400;
const MAX_END_STEP_MS = 500;
const SLIDE_MIN_MS = 60;
const SLIDE_MAX_MS = 220;
const SLIDE_RATIO = 0.8;

export function endStepDuration(random: number): number {
  return MIN_END_STEP_MS + random * (MAX_END_STEP_MS - MIN_END_STEP_MS);
}

export function stepDelay(step: number, revealStep: number, endStepMs: number): number {
  const progress = Math.min(step / (revealStep - 1), 1);
  const logDelay = Math.log(FAST_STEP_MS) + progress * Math.log(endStepMs / FAST_STEP_MS);
  return Math.round(Math.exp(logDelay));
}

export function slideDuration(delay: number): number {
  return Math.min(SLIDE_MAX_MS, Math.max(SLIDE_MIN_MS, Math.round(delay * SLIDE_RATIO)));
}

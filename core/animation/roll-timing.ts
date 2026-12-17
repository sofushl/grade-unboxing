const FAST_STEP_MS = 40;
const END_MIN_MS = 400;
const END_MAX_MS = 500;
const SLIDE_MIN_MS = 60;
const SLIDE_MAX_MS = 220;
const SLIDE_RATIO = 0.8;

export function endStepDuration(random: number): number {
  return END_MIN_MS + random * (END_MAX_MS - END_MIN_MS);
}

export function stepDelay(step: number, revealStep: number, endStepMs: number): number {
  const progress = Math.min(step / (revealStep - 1), 1);
  return Math.round(FAST_STEP_MS * (endStepMs / FAST_STEP_MS) ** progress);
}

export function slideDuration(delay: number): number {
  const scaled = Math.round(delay * SLIDE_RATIO);
  return Math.min(SLIDE_MAX_MS, Math.max(SLIDE_MIN_MS, scaled));
}

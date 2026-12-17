import { isPassFailKey, isPassKey, LETTER_GRADES } from '../grades/card-model';
import type { CardKey, LetterGrade, PassKey } from '../grades/card-model';

const MIN_REVEAL = 40;
const MAX_REVEAL = 50;
const VISIBLE = 5;
const TAIL = Math.ceil(VISIBLE / 2) + 1;

const LETTER_WEIGHT: Readonly<Record<LetterGrade, number>> = {
  A: 1,
  B: 1.05,
  C: 1.1,
  D: 1.15,
  E: 1.2,
  F: 1.25,
};

export interface CardSequence {
  cards: Array<CardKey | null>;
  revealIndex: number;
}

function randomBetween(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function shuffled<T>(items: readonly T[]): T[] {
  const pool = [...items];
  const out: T[] = [];
  while (pool.length > 0) {
    out.push(...pool.splice(randomBetween(0, pool.length - 1), 1));
  }
  return out;
}

function weightedLetter(): LetterGrade {
  const total = LETTER_GRADES.reduce((sum, letter) => sum + LETTER_WEIGHT[letter], 0);
  let roll = Math.random() * total;
  for (const letter of LETTER_GRADES) {
    roll -= LETTER_WEIGHT[letter];
    if (roll < 0) {
      return letter;
    }
  }
  return 'F';
}

function decoyPass(finalKey: CardKey, alternatives: readonly PassKey[]): PassKey {
  if (isPassKey(finalKey)) {
    return finalKey;
  }
  return alternatives[randomBetween(0, alternatives.length - 1)] ?? finalKey;
}

function passFailFiller(
  finalKey: CardKey,
  alternatives: readonly PassKey[],
  count: number,
): CardKey[] {
  const passShare = 0.25 + Math.random() * 0.25;
  const passSlots = Math.round((count + 1) * passShare) - (isPassKey(finalKey) ? 1 : 0);
  const filler: CardKey[] = Array.from({ length: count }, (_, index) =>
    index < passSlots ? decoyPass(finalKey, alternatives) : 'fail',
  );
  return shuffled(filler);
}

export function buildSequence(
  finalKey: CardKey | null,
  passAlternatives: readonly PassKey[],
): CardSequence {
  const revealIndex = randomBetween(MIN_REVEAL, MAX_REVEAL);
  const count = revealIndex + TAIL;
  const filler =
    finalKey !== null && isPassFailKey(finalKey)
      ? passFailFiller(finalKey, passAlternatives, count)
      : Array.from({ length: count }, () => weightedLetter());
  const cards: Array<CardKey | null> = [
    ...filler.slice(0, revealIndex),
    finalKey,
    ...filler.slice(revealIndex),
  ];
  return { cards, revealIndex };
}

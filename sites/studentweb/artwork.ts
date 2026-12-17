import { browser } from 'wxt/browser';

const ARTWORK_PATHS = {
  A: '/assets/grades/grade-A.svg',
  B: '/assets/grades/grade-B.svg',
  C: '/assets/grades/grade-C.svg',
  D: '/assets/grades/grade-D.svg',
  E: '/assets/grades/grade-E.svg',
  F: '/assets/grades/grade-F.svg',
  fail: '/assets/grades/grade-fail.svg',
  passApproved: '/assets/grades/grade-passApproved.svg',
  passB: '/assets/grades/grade-passB.svg',
  passG: '/assets/grades/grade-passG.svg',
  passGreidd: '/assets/grades/grade-passGreidd.svg',
  passP: '/assets/grades/grade-passP.svg',
  unknown: '/assets/grades/grade-unknown.svg',
} as const;

type ArtworkKey = keyof typeof ARTWORK_PATHS;
type ArtworkPath = (typeof ARTWORK_PATHS)[ArtworkKey];

function isArtworkKey(key: string): key is ArtworkKey {
  return Object.hasOwn(ARTWORK_PATHS, key);
}

export function artworkPath(key: string): ArtworkPath {
  if (!isArtworkKey(key)) {
    throw new Error(`Grade Unboxing: no artwork for ${key}`);
  }
  return ARTWORK_PATHS[key];
}

export function studentwebArtworkUrl(key: string): string {
  return browser.runtime.getURL(artworkPath(key));
}

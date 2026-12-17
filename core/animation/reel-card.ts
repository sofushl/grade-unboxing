import type { CardKey } from '../grades/card-model';

export function createReelCard(
  key: CardKey | null,
  fallbackLabel: string,
  artworkUrl: (cardKey: CardKey) => string,
): HTMLElement {
  const card = document.createElement('div');
  card.className = 'case-reel-card';
  if (key === null) {
    card.textContent = fallbackLabel;
    return card;
  }
  const image = document.createElement('img');
  image.className = 'case-reel-card-image';
  image.alt = key;
  image.src = artworkUrl(key);
  card.append(image);
  return card;
}

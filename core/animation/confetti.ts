const COLORS = ['#FFD100', '#FF6B6B', '#6EE7B7', '#60A5FA', '#A78BFA', '#F472B6'];
const PIECE_TOTAL = 40;
const BASE_MS = 1400;
const SPEED_LOW = 0.85;
const SPEED_HIGH = 1.15;
const MAX_DELAY_MS = 180;
const FRAME_STEPS = 12;
const SPREAD_PX = 280;
const LIFT_MIN_PX = 260;
const LIFT_RANGE_PX = 360;
const FALL_PX = 520;
const FADE_AT = 0.7;
const SQUARE_BOX: readonly [number, number] = [9, 9];
const RIBBON_BOX: readonly [number, number] = [5, 16];
export const CONFETTI_LIFETIME_MS: number = BASE_MS * SPEED_HIGH + MAX_DELAY_MS;

type Shape = 'square' | 'ribbon' | 'dot';
const SHAPES: readonly Shape[] = ['square', 'ribbon', 'dot'];

interface Flight {
  readonly x: number;
  readonly lift: number;
  readonly spin: number;
}

function between(min: number, range: number): number {
  return min + Math.random() * range;
}

function randomShape(): Shape {
  return SHAPES[Math.floor(Math.random() * SHAPES.length)] ?? 'square';
}

function makePiece(color: string, shape: Shape): HTMLElement {
  const piece = document.createElement('div');
  piece.className = 'case-confetti';
  piece.style.background = color;
  const [width, height] = shape === 'ribbon' ? RIBBON_BOX : SQUARE_BOX;
  piece.style.width = `${width}px`;
  piece.style.height = `${height}px`;
  if (shape === 'dot') {
    piece.style.borderRadius = '50%';
  }
  return piece;
}

function randomFlight(): Flight {
  return {
    lift: between(LIFT_MIN_PX, LIFT_RANGE_PX),
    spin: between(-720, 1440),
    x: between(-SPREAD_PX, SPREAD_PX * 2),
  };
}

function framesFor(flight: Flight): Keyframe[] {
  return Array.from({ length: FRAME_STEPS + 1 }, (_, step) => {
    const t = step / FRAME_STEPS;
    const dx = flight.x * t;
    const dy = -flight.lift * t + FALL_PX * t * t;
    const opacity = t < FADE_AT ? 1 : 1 - (t - FADE_AT) / (1 - FADE_AT);
    return {
      offset: t,
      opacity,
      transform: `translate(${dx}px, ${dy}px) rotate(${flight.spin * t}deg)`,
    };
  });
}

function fly(piece: HTMLElement, flight: Flight): void {
  const animation = piece.animate(framesFor(flight), {
    delay: Math.random() * MAX_DELAY_MS,
    duration: BASE_MS * between(SPEED_LOW, SPEED_HIGH - SPEED_LOW),
    easing: 'linear',
    fill: 'forwards',
  });
  animation.addEventListener('finish', () => {
    piece.remove();
  });
}

export function burstConfetti(target: HTMLElement, host: HTMLElement): void {
  const targetBox = target.getBoundingClientRect();
  const hostBox = host.getBoundingClientRect();
  const originX = targetBox.left - hostBox.left + targetBox.width / 2;
  const originY = targetBox.top - hostBox.top + targetBox.height / 2;

  const pieces = Array.from({ length: PIECE_TOTAL }, (_, index) => {
    const piece = makePiece(COLORS[index % COLORS.length] ?? '#FFD100', randomShape());
    piece.style.left = `${originX}px`;
    piece.style.top = `${originY}px`;
    return piece;
  });
  host.append(...pieces);
  for (const piece of pieces) {
    fly(piece, randomFlight());
  }
}

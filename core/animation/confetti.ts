const PALETTE = ['#FFD100', '#FF6B6B', '#6EE7B7', '#60A5FA', '#A78BFA', '#F472B6'];
const PIECE_COUNT = 40;
const RUN_MS = 1400;
const MIN_RUN_FACTOR = 0.85;
const MAX_RUN_FACTOR = 1.15;
const MAX_START_DELAY_MS = 180;
const KEYFRAME_STEPS = 12;
const LAUNCH_X_PX = 280;
const LAUNCH_UP_MIN_PX = 260;
const LAUNCH_UP_RANGE_PX = 360;
const GRAVITY_PX = 520;
const FADE_START = 0.7;
export const CONFETTI_LIFETIME_MS: number = RUN_MS * MAX_RUN_FACTOR + MAX_START_DELAY_MS;

type Shape = 'square' | 'ribbon' | 'dot';
const SHAPES: readonly Shape[] = ['square', 'ribbon', 'dot'];

interface Launch {
  readonly x: number;
  readonly up: number;
  readonly spin: number;
}

function between(min: number, range: number): number {
  return min + Math.random() * range;
}

function pickShape(): Shape {
  return SHAPES[Math.floor(Math.random() * SHAPES.length)] ?? 'square';
}

function createPiece(color: string, shape: Shape): HTMLElement {
  const piece = document.createElement('div');
  piece.className = 'case-confetti';
  piece.style.background = color;
  if (shape === 'dot') {
    piece.style.borderRadius = '50%';
    piece.style.width = '9px';
    piece.style.height = '9px';
  } else if (shape === 'ribbon') {
    piece.style.width = '5px';
    piece.style.height = '16px';
  } else {
    piece.style.width = '9px';
    piece.style.height = '9px';
  }
  return piece;
}

function randomLaunch(): Launch {
  return {
    spin: between(-720, 1440),
    up: between(LAUNCH_UP_MIN_PX, LAUNCH_UP_RANGE_PX),
    x: between(-LAUNCH_X_PX, LAUNCH_X_PX * 2),
  };
}

function trajectoryFrames(launch: Launch): Keyframe[] {
  return Array.from({ length: KEYFRAME_STEPS + 1 }, (_, step) => {
    const t = step / KEYFRAME_STEPS;
    const dx = launch.x * t;
    const dy = -launch.up * t + GRAVITY_PX * t * t;
    const opacity = t < FADE_START ? 1 : 1 - (t - FADE_START) / (1 - FADE_START);
    return {
      offset: t,
      opacity,
      transform: `translate(${dx}px, ${dy}px) rotate(${launch.spin * t}deg)`,
    };
  });
}

function launchPiece(piece: HTMLElement, launch: Launch): void {
  const animation = piece.animate(trajectoryFrames(launch), {
    delay: Math.random() * MAX_START_DELAY_MS,
    duration: RUN_MS * between(MIN_RUN_FACTOR, MAX_RUN_FACTOR - MIN_RUN_FACTOR),
    easing: 'linear',
    fill: 'forwards',
  });
  animation.addEventListener('finish', () => {
    piece.remove();
  });
}

export function burstConfetti(target: HTMLElement, host: HTMLElement): void {
  const targetRect = target.getBoundingClientRect();
  const hostRect = host.getBoundingClientRect();
  const originX = targetRect.left - hostRect.left + targetRect.width / 2;
  const originY = targetRect.top - hostRect.top + targetRect.height / 2;

  const pieces = Array.from({ length: PIECE_COUNT }, (_, index) => {
    const color = PALETTE[index % PALETTE.length] ?? '#FFD100';
    const piece = createPiece(color, pickShape());
    piece.style.left = `${originX}px`;
    piece.style.top = `${originY}px`;
    return piece;
  });
  host.append(...pieces);
  for (const piece of pieces) {
    launchPiece(piece, randomLaunch());
  }
}

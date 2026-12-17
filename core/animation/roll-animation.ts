import { burstConfetti, CONFETTI_LIFETIME_MS } from './confetti';
import type { CardKey } from '../grades/card-model';
import { createReelCard } from './reel-card';
import { endStepDuration, slideDuration, stepDelay } from './roll-timing';
import { buildSequence } from './sequence';
import type { CaseSound } from './sound-effects';
import type { Wheel } from '../grades/wheel';

const START_DELAY_MS = 100;
const CLOSE_GUARD_MS = 400;

export interface CaseRollContext {
  readonly overlay: HTMLElement;
  readonly span: HTMLElement;
  readonly realGrade: string;
  readonly wheel: Wheel;
  readonly session: AbortController;
  readonly sound: CaseSound;
  readonly artworkUrl: (key: CardKey) => string;
}

function queryRequired(root: ParentNode, selector: string): HTMLElement {
  const found = root.querySelector<HTMLElement>(selector);
  if (!found) {
    throw new Error(`Grade Unboxing: missing ${selector}`);
  }
  return found;
}

export class CaseRollAnimation {
  private readonly context: CaseRollContext;
  private readonly dialog: HTMLElement;
  private readonly viewport: HTMLElement;
  private readonly reel: HTMLElement;
  private readonly skipButton: HTMLElement;
  private readonly reelCards: HTMLElement[];
  private readonly revealIndex: number;
  private readonly stepWidth: number;
  private readonly firstCardOffset: number;
  private readonly endStepMs: number;
  private index = 0;
  private currentIndex = -1;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private revealed = false;
  private revealedAt = 0;

  public constructor(context: CaseRollContext) {
    this.context = context;
    const { overlay, wheel, realGrade, artworkUrl } = context;
    this.dialog = queryRequired(overlay, '.case-dialog');
    this.viewport = queryRequired(overlay, '.case-viewport');
    this.reel = queryRequired(overlay, '.case-reel');
    this.skipButton = queryRequired(overlay, '.case-skip-button');

    const sequence = buildSequence(wheel.finalKey, wheel.passAlternatives);
    for (const key of sequence.cards) {
      this.reel.append(createReelCard(key, realGrade, artworkUrl));
    }
    this.revealIndex = sequence.revealIndex;
    this.reelCards = [...this.reel.querySelectorAll<HTMLElement>('.case-reel-card')];

    const [first, second] = this.reelCards;
    this.stepWidth = first && second ? second.offsetLeft - first.offsetLeft : 0;
    this.firstCardOffset = (this.viewport.clientWidth - (first?.offsetWidth ?? 0)) / 2;
    this.endStepMs = endStepDuration(Math.random());
  }

  public start(): void {
    const { session } = this.context;
    this.skipButton.addEventListener(
      'click',
      () => {
        this.onSkipClick();
      },
      { signal: session.signal },
    );
    session.signal.addEventListener(
      'abort',
      () => {
        clearTimeout(this.timer);
      },
      { once: true },
    );

    this.reel.style.transition = 'none';
    this.centerOn(0);
    this.reel.getBoundingClientRect();
    this.reel.style.transition = '';
    this.skipButton.focus();
    const firstDelay = stepDelay(0, this.revealIndex, this.endStepMs);
    this.timer = setTimeout(() => {
      this.advance();
    }, START_DELAY_MS + firstDelay);
  }

  private onSkipClick(): void {
    if (!this.revealed) {
      this.reveal();
      return;
    }
    if (performance.now() - this.revealedAt > CLOSE_GUARD_MS) {
      this.context.session.abort();
    }
  }

  private centerOn(position: number): void {
    this.reel.style.transform = `translateX(${this.firstCardOffset - position * this.stepWidth}px)`;
    this.reelCards[this.currentIndex]?.classList.remove('is-current');
    this.reelCards[position]?.classList.add('is-current');
    this.currentIndex = position;
  }

  private advance(): void {
    if (this.context.session.signal.aborted) {
      return;
    }
    this.index += 1;
    const delay = stepDelay(this.index, this.revealIndex, this.endStepMs);
    this.reel.style.transition = `transform ${slideDuration(delay)}ms cubic-bezier(0.2, 0.8, 0.2, 1)`;
    this.centerOn(this.index);
    this.context.sound.tick();

    if (this.index === this.revealIndex) {
      this.reveal();
      return;
    }
    this.timer = setTimeout(() => {
      this.advance();
    }, delay);
  }

  private reveal(): void {
    if (this.revealed || this.context.session.signal.aborted) {
      return;
    }
    const { span, realGrade, sound, session } = this.context;
    this.revealed = true;
    this.revealedAt = performance.now();
    clearTimeout(this.timer);
    this.skipButton.textContent = 'Close';
    this.centerOn(this.revealIndex);

    span.textContent = realGrade;
    span.classList.add('grade-revealed');
    const winner = this.reelCards[this.revealIndex];
    if (winner) {
      winner.classList.add('is-winner');
      burstConfetti(this.viewport, this.dialog);
    }
    sound.reveal();
    this.timer = setTimeout(() => {
      session.abort();
    }, CONFETTI_LIFETIME_MS);
  }
}

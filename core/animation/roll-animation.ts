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

function requireElement(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) {
    throw new Error(`Grade Unboxing: missing ${selector}`);
  }
  return element;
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
    const { overlay } = context;
    this.dialog = requireElement(overlay, '.case-dialog');
    this.viewport = requireElement(overlay, '.case-viewport');
    this.reel = requireElement(overlay, '.case-reel');
    this.skipButton = requireElement(overlay, '.case-skip-button');

    const { cards, revealIndex } = buildSequence(
      context.wheel.finalKey,
      context.wheel.passAlternatives,
    );
    for (const key of cards) {
      this.reel.append(createReelCard(key, context.realGrade, context.artworkUrl));
    }
    this.revealIndex = revealIndex;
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
        if (this.revealed) {
          if (performance.now() - this.revealedAt > CLOSE_GUARD_MS) {
            session.abort();
          }
          return;
        }
        this.reveal();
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
    this.timer = setTimeout(
      () => {
        this.advance();
      },
      START_DELAY_MS + stepDelay(0, this.revealIndex, this.endStepMs),
    );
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
    this.revealed = true;
    this.revealedAt = performance.now();
    clearTimeout(this.timer);
    this.skipButton.textContent = 'Close';
    this.centerOn(this.revealIndex);

    this.context.span.textContent = this.context.realGrade;
    this.context.span.classList.add('grade-revealed');
    const winner = this.reelCards[this.revealIndex];
    if (winner) {
      winner.classList.add('is-winner');
      burstConfetti(this.viewport, this.dialog);
    }
    this.context.sound.reveal();
    this.timer = setTimeout(() => {
      this.context.session.abort();
    }, CONFETTI_LIFETIME_MS);
  }
}

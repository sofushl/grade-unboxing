interface AudioGlobals {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

interface Swell {
  readonly floor: number;
  readonly peak: number;
  readonly attack: number;
  readonly release: number;
}

const TICK_S = 0.06;
const REVEAL_S = 0.9;
const CLICK_FLOOR = 0.0001;

const globalScope: AudioGlobals = globalThis;

function swell(param: AudioParam, now: number, shape: Swell): void {
  param.setValueAtTime(shape.floor, now);
  param.exponentialRampToValueAtTime(shape.peak, now + shape.attack);
  param.exponentialRampToValueAtTime(CLICK_FLOOR, now + shape.release);
}

export class CaseSound {
  private readonly context: AudioContext | null;

  public constructor() {
    const Ctor = globalScope.AudioContext ?? globalScope.webkitAudioContext;
    this.context = Ctor ? new Ctor() : null;
  }

  public tick(): void {
    const ctx = this.context;
    if (ctx) {
      this.noiseClick(ctx, ctx.currentTime);
      this.toneClick(ctx, ctx.currentTime);
    }
  }

  public reveal(): void {
    const ctx = this.context;
    if (ctx) {
      this.bell(ctx, ctx.currentTime);
      this.overtone(ctx, ctx.currentTime);
    }
  }

  public dispose(): void {
    void this.context?.close();
  }

  private noiseClick(ctx: AudioContext, now: number): void {
    const frames = Math.floor(ctx.sampleRate * 0.03);
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) {
      samples[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1200 + Math.random() * 800;
    const amp = ctx.createGain();
    swell(amp.gain, now, { attack: 0.005, floor: CLICK_FLOOR, peak: 0.06, release: TICK_S });

    source.connect(band).connect(amp).connect(ctx.destination);
    source.start(now);
    source.stop(now + TICK_S);
  }

  private toneClick(ctx: AudioContext, now: number): void {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 1000 + Math.random() * 600;
    const amp = ctx.createGain();
    swell(amp.gain, now, { attack: 0.004, floor: CLICK_FLOOR, peak: 0.08, release: TICK_S });

    osc.connect(amp).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + TICK_S);
  }

  private bell(ctx: AudioContext, now: number): void {
    const amp = ctx.createGain();
    swell(amp.gain, now, { attack: 0.02, floor: 0.001, peak: 0.12, release: 1.2 });
    amp.connect(ctx.destination);

    const low = ctx.createOscillator();
    low.frequency.value = 660;
    const high = ctx.createOscillator();
    high.frequency.value = 990;
    high.detune.value = 8;
    low.connect(amp);
    high.connect(amp);
    low.start(now);
    high.start(now + 0.01);
    low.stop(now + 0.9);
    high.stop(now + 0.95);
  }

  private overtone(ctx: AudioContext, now: number): void {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 220;
    const depth = ctx.createGain();
    depth.gain.value = 40;
    const carrier = ctx.createOscillator();
    carrier.frequency.value = 420;
    lfo.connect(depth).connect(carrier.frequency);

    const amp = ctx.createGain();
    swell(amp.gain, now, { attack: 0.02, floor: CLICK_FLOOR, peak: 0.03, release: REVEAL_S });
    carrier.connect(amp).connect(ctx.destination);

    lfo.start(now);
    carrier.start(now);
    lfo.stop(now + REVEAL_S);
    carrier.stop(now + REVEAL_S + 0.05);
  }
}

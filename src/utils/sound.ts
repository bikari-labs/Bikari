const MUTE_STORAGE_KEY = 'bikar_sound_muted';

type AudioContextConstructor = typeof AudioContext;

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private listeners = new Set<(muted: boolean) => void>();

  constructor() {
    this.muted = this.readStoredMute();
  }

  private readStoredMute(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = (window.AudioContext ||
        (window as unknown as { webkitAudioContext?: AudioContextConstructor })
          .webkitAudioContext) as AudioContextConstructor | undefined;
      if (!Ctor) return null;
      try {
        this.ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore autoplay policy rejection until next gesture
      });
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(MUTE_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage quota errors
      }
    }
    this.listeners.forEach((cb) => cb(next));
  }

  public toggleMute(): boolean {
    const next = !this.muted;
    this.setMuted(next);
    if (!next) {
      this.playPop();
    }
    return next;
  }

  public subscribe(listener: (muted: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public vibrate(pattern: number | number[]): void {
    if (typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Safe fallback on unsupported browsers
      }
    }
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /** Meaty mechanical click when pressing the big red button */
  public playPress(): void {
    this.vibrate(14);
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Low mechanical body thud
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(190, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(58, now + 0.085);
    bodyGain.gain.setValueAtTime(0.32, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    bodyOsc.connect(bodyGain).connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.1);

    // Crisp switch snap
    const snapOsc = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snapOsc.type = 'square';
    snapOsc.frequency.setValueAtTime(980, now);
    snapOsc.frequency.exponentialRampToValueAtTime(260, now + 0.025);
    snapGain.gain.setValueAtTime(0.09, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    snapOsc.connect(snapGain).connect(ctx.destination);
    snapOsc.start(now);
    snapOsc.stop(now + 0.035);
  }

  /** Bubbly playful pop for cards and popping decoy buttons */
  public playPop(): void {
    this.vibrate(10);
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.075);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  /** Fast airy whoosh when the button flees across the arena */
  public playWhoosh(): void {
    this.vibrate([8, 20, 8]);
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.22);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.4, now);
    filter.frequency.setValueAtTime(360, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.09);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.21);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.23);
  }

  /** Comedic descending womp-womp error horn */
  public playError(): void {
    this.vibrate([25, 30, 45]);
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [
      { start: 0, dur: 0.16, f0: 293.66, f1: 277.18 },
      { start: 0.18, dur: 0.32, f0: 246.94, f1: 185.0 },
    ];

    notes.forEach(({ start, dur, f0, f1 }) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f0, now + start);
      osc.frequency.linearRampToValueAtTime(f1, now + start + dur);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, now + start);
      filter.frequency.linearRampToValueAtTime(480, now + start + dur);

      gain.gain.setValueAtTime(0.15, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);

      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    });
  }

  /** Realistic electrical light-switch clack */
  public playSwitch(): void {
    this.vibrate(18);
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const clickTimes = [0, 0.028];
    clickTimes.forEach((offset, idx) => {
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 0.03);

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(idx === 0 ? 1800 : 1200, now + offset);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(idx === 0 ? 0.3 : 0.22, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.025);

      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now + offset);
      noise.stop(now + offset + 0.028);
    });
  }

  /** Short digital glitch burst for fake 404 and screen tilt */
  public playGlitch(): void {
    this.vibrate([15, 20, 15]);
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [880, 180, 1320, 260, 640];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * 0.035);
      gain.gain.setValueAtTime(0.11, now + i * 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (i + 1) * 0.035);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.035);
      osc.stop(now + (i + 1) * 0.035 + 0.005);
    });
  }

  /** Sharp metallic crack for breaking chains and padlocks */
  public playCrack(): void {
    this.vibrate([22, 18, 30]);
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.14);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(1.5, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.32, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    noise.connect(filter).connect(nGain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.13);

    const ring = ctx.createOscillator();
    const rGain = ctx.createGain();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(1180, now);
    ring.frequency.exponentialRampToValueAtTime(420, now + 0.14);
    rGain.gain.setValueAtTime(0.18, now);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    ring.connect(rGain).connect(ctx.destination);
    ring.start(now);
    ring.stop(now + 0.16);
  }

  /** Crisp countdown / overheat tick with adjustable pitch multiplier */
  public playTick(pitch = 1): void {
    this.vibrate(12);
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const clampedPitch = Math.max(0.5, Math.min(3.5, pitch));
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520 * clampedPitch, now);
    osc.frequency.exponentialRampToValueAtTime(340 * clampedPitch, now + 0.065);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Cheerful celebratory fanfare when unlocking the final certificate */
  public playFanfare(): void {
    this.vibrate([25, 35, 25, 35, 70]);
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const melody = [
      { freq: 523.25, time: 0.0, dur: 0.14 }, // C5
      { freq: 659.25, time: 0.12, dur: 0.14 }, // E5
      { freq: 783.99, time: 0.24, dur: 0.14 }, // G5
      { freq: 1046.5, time: 0.38, dur: 0.42 }, // C6
    ];

    melody.forEach(({ freq, time, dur }) => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      overtone.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + time);
      overtone.frequency.setValueAtTime(freq * 2, now + time);

      gain.gain.setValueAtTime(0.001, now + time);
      gain.gain.linearRampToValueAtTime(0.2, now + time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + time + dur);

      osc.connect(gain);
      overtone.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + time);
      overtone.start(now + time);
      osc.stop(now + time + dur + 0.03);
      overtone.stop(now + time + dur + 0.03);
    });
  }
}

export const sound = new SoundEngine();

export const playPress = () => sound.playPress();
export const playPop = () => sound.playPop();
export const playWhoosh = () => sound.playWhoosh();
export const playError = () => sound.playError();
export const playSwitch = () => sound.playSwitch();
export const playGlitch = () => sound.playGlitch();
export const playCrack = () => sound.playCrack();
export const playTick = (pitch = 1) => sound.playTick(pitch);
export const playFanfare = () => sound.playFanfare();
export const vibrate = (pattern: number | number[]) => sound.vibrate(pattern);

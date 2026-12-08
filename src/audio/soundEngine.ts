export type SoundLevel = "loud" | "soft" | "off";

export const SOUND_LEVEL_GAIN: Record<SoundLevel, number> = {
  loud: 1.0,
  soft: 0.45,
  off: 0
};

export function cycleSoundLevel(current: SoundLevel): SoundLevel {
  if (current === "loud") return "soft";
  if (current === "soft") return "off";
  return "loud";
}

/**
 * Zero-dependency offline Web Audio API synthesizer for punchy tabletop sounds:
 * wheel rim-peg ticks, cardstock deal flicks, winner chime, and round-complete fanfare.
 * Routes all voices through a shared master gain bus and soft-clipping dynamics limiter
 * so effects stay loud, crisp, and distortion-free on phone and laptop speakers.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private level: SoundLevel = "loud";
  private volume = SOUND_LEVEL_GAIN.loud;
  private lastTickAt = 0;

  setLevel(next: SoundLevel): void {
    this.level = next;
    this.volume = SOUND_LEVEL_GAIN[next];
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  getLevel(): SoundLevel {
    return this.level;
  }

  setVolume(next: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(next) ? next : 0));
    this.volume = clamped;
    this.level = clamped <= 0 ? "off" : clamped <= 0.6 ? "soft" : "loud";
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  getVolume(): number {
    return this.volume;
  }

  setEnabled(next: boolean): void {
    if (!next) {
      this.setLevel("off");
    } else if (this.level === "off") {
      this.setLevel("loud");
    }
  }

  isEnabled(): boolean {
    return this.level !== "off" && this.volume > 0;
  }

  private getOutput(): { ctx: AudioContext; out: AudioNode } | null {
    if (!this.isEnabled() || typeof window === "undefined") return null;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;

    if (!this.ctx) {
      const ctx = new AudioCtor();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.volume, ctx.currentTime);

      if (typeof ctx.createDynamicsCompressor === "function") {
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.setValueAtTime(-4, ctx.currentTime);
        limiter.knee.setValueAtTime(6, ctx.currentTime);
        limiter.ratio.setValueAtTime(12, ctx.currentTime);
        limiter.attack.setValueAtTime(0.002, ctx.currentTime);
        limiter.release.setValueAtTime(0.08, ctx.currentTime);
        masterGain.connect(limiter);
        limiter.connect(ctx.destination);
      } else {
        masterGain.connect(ctx.destination);
      }

      this.ctx = ctx;
      this.masterGain = masterGain;
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }

    return this.masterGain ? { ctx: this.ctx, out: this.masterGain } : null;
  }

  /**
   * Snappy wooden-arcade peg tick as a wheel divider passes the pointer.
   */
  playPegTick(): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    if (now - this.lastTickAt < 0.022) return;
    this.lastTickAt = now;

    // Warm woody body
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = "triangle";
    bodyOsc.frequency.setValueAtTime(760, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(210, now + 0.032);

    bodyGain.gain.setValueAtTime(0.42, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(out);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.038);

    // Crisp arcade peg transient click
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = "sine";
    clickOsc.frequency.setValueAtTime(1850, now);
    clickOsc.frequency.exponentialRampToValueAtTime(640, now + 0.012);

    clickGain.gain.setValueAtTime(0.18, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);

    clickOsc.connect(clickGain);
    clickGain.connect(out);
    clickOsc.start(now);
    clickOsc.stop(now + 0.017);
  }

  /**
   * Crisp cardstock flick when dealing, flipping, or tapping a prompt card.
   */
  playCardDeal(): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const length = Math.floor(ctx.sampleRate * 0.06);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 1.3);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1550, now);
    filter.Q.setValueAtTime(0.85, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.48, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(out);
    src.start(now);

    // Tactile snap body so card taps register cleanly on small speakers
    const snapOsc = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snapOsc.type = "triangle";
    snapOsc.frequency.setValueAtTime(420, now);
    snapOsc.frequency.exponentialRampToValueAtTime(150, now + 0.025);
    snapGain.gain.setValueAtTime(0.16, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

    snapOsc.connect(snapGain);
    snapGain.connect(out);
    snapOsc.start(now);
    snapOsc.stop(now + 0.03);
  }

  /**
   * Upbeat rising four-note game-show arpeggio when the wheel selects a winner.
   */
  playWinChime(): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.062;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.36, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.36);

      // Add a subtle sparkle harmonic on the peak note
      if (idx === notes.length - 1) {
        const sparkleOsc = ctx.createOscillator();
        const sparkleGain = ctx.createGain();
        sparkleOsc.type = "sine";
        sparkleOsc.frequency.setValueAtTime(freq * 2, start);
        sparkleGain.gain.setValueAtTime(0.14, start);
        sparkleGain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
        sparkleOsc.connect(sparkleGain);
        sparkleGain.connect(out);
        sparkleOsc.start(start);
        sparkleOsc.stop(start + 0.34);
      }
    });
  }

  /**
   * Celebratory tabletop fanfare chord when a round completes.
   */
  playRoundComplete(): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    // Warm grounding bass foundation (C4)
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = "triangle";
    bassOsc.frequency.setValueAtTime(261.63, now);
    bassGain.gain.setValueAtTime(0.24, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    bassOsc.connect(bassGain);
    bassGain.connect(out);
    bassOsc.start(now);
    bassOsc.stop(now + 0.54);

    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.072;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.32, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.46);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }

  /**
   * Short two-note chime played when adjusting volume so players immediately hear the level.
   */
  playVolumePreview(): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const notes = [587.33, 880];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.32, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  }

  /**
   * Crisp countdown suspense tick during the last 5 seconds of the Bluff Clock.
   */
  playCountdownTick(urgent = false): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(urgent ? 1080 : 820, now);
    osc.frequency.exponentialRampToValueAtTime(urgent ? 520 : 380, now + 0.045);

    gain.gain.setValueAtTime(urgent ? 0.34 : 0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /**
   * Two-tone brass lock cue when the Bluff Clock expires and seals both boxes for unboxing.
   */
  playLockChime(): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const notes = [440, 329.63];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.36, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.26);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.28);
    });
  }

  /**
   * Tactile hollow pop and air whoosh when lifting a 3D mystery box lid off.
   */
  playLidPop(): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    // Hollow rising pop sweep
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = "triangle";
    popOsc.frequency.setValueAtTime(210, now);
    popOsc.frequency.exponentialRampToValueAtTime(640, now + 0.068);
    popGain.gain.setValueAtTime(0.4, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    popOsc.connect(popGain);
    popGain.connect(out);
    popOsc.start(now);
    popOsc.stop(now + 0.095);

    // Subtle cardboard air-release whoosh
    const length = Math.floor(ctx.sampleRate * 0.055);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(980, now);
    filter.Q.setValueAtTime(1.0, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.26, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    src.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(out);
    src.start(now);
  }

  /**
   * Rapid mechanical arcade slot reel ratchet click while reels spin.
   */
  playSlotTick(): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    if (now - this.lastTickAt < 0.03) return;
    this.lastTickAt = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.02);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.026);
  }

  /**
   * Bright metallic ding when a slot reel locks into place.
   */
  playReelLock(reelIndex: 1 | 2): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const baseFreq = reelIndex === 1 ? 659.25 : 880;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(baseFreq, now);
    gain.gain.setValueAtTime(0.36, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.26);

    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(baseFreq * 2, now);
    overtoneGain.gain.setValueAtTime(0.14, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    overtone.connect(overtoneGain);
    overtoneGain.connect(out);
    overtone.start(now);
    overtone.stop(now + 0.22);
  }

  /**
   * Upbeat 3-note arcade jackpot chime once Song and Twist both settle.
   */
  playSlotJackpot(): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 1174.66];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.34, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.34);
    });
  }

  /**
   * Crisp wooden movie clapperboard snap ("ACTION!") for The Impressionalist.
   */
  playClapperSnap(): void {
    const audio = this.getOutput();
    if (!audio) return;
    const { ctx, out } = audio;
    const now = ctx.currentTime;

    // Short filtered noise burst for the wooden slate clack
    const bufferSize = Math.floor(ctx.sampleRate * 0.055);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      channelData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.012));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1650, now);
    filter.Q.setValueAtTime(1.4, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.65, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(out);
    noise.start(now);

    // Punchy wood resonance knock
    const wood = ctx.createOscillator();
    const woodGain = ctx.createGain();
    wood.type = "triangle";
    wood.frequency.setValueAtTime(420, now);
    wood.frequency.exponentialRampToValueAtTime(145, now + 0.045);
    woodGain.gain.setValueAtTime(0.45, now);
    woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    wood.connect(woodGain);
    woodGain.connect(out);
    wood.start(now);
    wood.stop(now + 0.06);

    // Quick spotlight sparkle chime a beat after the clack
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = "sine";
    chime.frequency.setValueAtTime(880, now + 0.065);
    chimeGain.gain.setValueAtTime(0.22, now + 0.065);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    chime.connect(chimeGain);
    chimeGain.connect(out);
    chime.start(now + 0.065);
    chime.stop(now + 0.3);
  }
}

export const soundEngine = new SoundEngine();

// Procedural Web Audio synthesizer for the Pre-Launch Countdown Grand Finale.
// Zero external audio assets (zero 404s) with soft-clipped dynamics limiting.

type AudioPhase = 'converge' | 'implode' | 'explode';

class CountdownFinaleAudioEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private activeNodes: Array<{ stop?: (when?: number) => void; disconnect?: () => void }> = [];
  private activeTimers: number[] = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        const ctx = new AudioCtx();
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-14, ctx.currentTime);
        compressor.knee.setValueAtTime(18, ctx.currentTime);
        compressor.ratio.setValueAtTime(6, ctx.currentTime);
        compressor.attack.setValueAtTime(0.004, ctx.currentTime);
        compressor.release.setValueAtTime(0.22, ctx.currentTime);

        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.82, ctx.currentTime);

        compressor.connect(masterGain);
        masterGain.connect(ctx.destination);

        this.ctx = ctx;
        this.compressor = compressor;
        this.noiseBuffer = this.buildNoiseBuffer(ctx);
      } catch {
        return null;
      }
    }

    return this.ctx;
  }

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  }

  private trackNode<T extends { stop?: (when?: number) => void; disconnect?: () => void }>(
    node: T
  ): T {
    this.activeNodes.push(node);
    return node;
  }

  public playPhase(phase: AudioPhase): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;

    const startAudio = () => {
      if (!this.ctx || !this.compressor) return;
      if (phase === 'converge') this.triggerConverge(this.ctx, this.compressor);
      else if (phase === 'implode') this.triggerImplode(this.ctx, this.compressor);
      else if (phase === 'explode') this.triggerExplode(this.ctx, this.compressor);
    };

    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => startAudio())
        .catch(() => {});
    } else {
      startAudio();
    }
  }

  private triggerConverge(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    const dur = 2.05;

    // 1. Deep gravity sub-bass riser (55 Hz -> 110 Hz)
    const subOsc = this.trackNode(ctx.createOscillator());
    const subGain = this.trackNode(ctx.createGain());
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(52, now);
    subOsc.frequency.exponentialRampToValueAtTime(116, now + dur);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.exponentialRampToValueAtTime(0.32, now + 0.45);
    subGain.gain.exponentialRampToValueAtTime(0.45, now + dur - 0.05);
    subGain.gain.linearRampToValueAtTime(0.001, now + dur + 0.12);

    subOsc.connect(subGain);
    subGain.connect(dest);
    subOsc.start(now);
    subOsc.stop(now + dur + 0.15);

    // 2. Swirling prism vortex whoosh
    if (this.noiseBuffer) {
      const noise = this.trackNode(ctx.createBufferSource());
      noise.buffer = this.noiseBuffer;
      noise.loop = true;

      const filter = this.trackNode(ctx.createBiquadFilter());
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(2.6, now);
      filter.frequency.setValueAtTime(260, now);
      filter.frequency.exponentialRampToValueAtTime(1950, now + dur);

      const noiseGain = this.trackNode(ctx.createGain());
      noiseGain.gain.setValueAtTime(0.001, now);
      noiseGain.gain.linearRampToValueAtTime(0.16, now + 0.6);
      noiseGain.gain.exponentialRampToValueAtTime(0.28, now + dur - 0.04);
      noiseGain.gain.linearRampToValueAtTime(0.001, now + dur + 0.1);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(dest);
      noise.start(now);
      noise.stop(now + dur + 0.12);
    }

    // 3. Crystalline harmonic shimmer pad (C4 - G4 - D5 - E5)
    const shimmerFreqs = [261.63, 392.0, 587.33, 659.25];
    shimmerFreqs.forEach((freq, idx) => {
      const osc = this.trackNode(ctx.createOscillator());
      const gain = this.trackNode(ctx.createGain());
      const filter = this.trackNode(ctx.createBiquadFilter());

      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * 0.985, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.04, now + dur);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(3400, now + dur);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.55 + idx * 0.12);
      gain.gain.linearRampToValueAtTime(0.08, now + dur - 0.05);
      gain.gain.linearRampToValueAtTime(0.001, now + dur + 0.15);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + dur + 0.18);
    });
  }

  private triggerImplode(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;
    const dur = 0.5;

    // 1. Vacuum compression pitch riser with sudden cut right before burst
    const riser = this.trackNode(ctx.createOscillator());
    const riserGain = this.trackNode(ctx.createGain());
    riser.type = 'sawtooth';
    riser.frequency.setValueAtTime(118, now);
    riser.frequency.exponentialRampToValueAtTime(740, now + dur - 0.04);

    const filter = this.trackNode(ctx.createBiquadFilter());
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(4.5, now);
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(4200, now + dur * 0.78);
    filter.frequency.exponentialRampToValueAtTime(140, now + dur);

    riserGain.gain.setValueAtTime(0.01, now);
    riserGain.gain.exponentialRampToValueAtTime(0.24, now + dur * 0.8);
    riserGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    riser.connect(filter);
    filter.connect(riserGain);
    riserGain.connect(dest);
    riser.start(now);
    riser.stop(now + dur + 0.02);

    // 2. High crystal tension ring
    const ping = this.trackNode(ctx.createOscillator());
    const pingGain = this.trackNode(ctx.createGain());
    ping.type = 'sine';
    ping.frequency.setValueAtTime(1046.5, now);
    ping.frequency.exponentialRampToValueAtTime(2093.0, now + dur * 0.9);
    pingGain.gain.setValueAtTime(0.001, now);
    pingGain.gain.exponentialRampToValueAtTime(0.11, now + dur * 0.72);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    ping.connect(pingGain);
    pingGain.connect(dest);
    ping.start(now);
    ping.stop(now + dur + 0.02);
  }

  private triggerExplode(ctx: AudioContext, dest: AudioNode): void {
    const now = ctx.currentTime;

    // 1. Supernova deep sub-bass impact drop (130 Hz -> 34 Hz)
    const boomOsc = this.trackNode(ctx.createOscillator());
    const boomGain = this.trackNode(ctx.createGain());
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(132, now);
    boomOsc.frequency.exponentialRampToValueAtTime(46, now + 0.22);
    boomOsc.frequency.exponentialRampToValueAtTime(32, now + 1.85);

    boomGain.gain.setValueAtTime(0.001, now);
    boomGain.gain.linearRampToValueAtTime(0.68, now + 0.015);
    boomGain.gain.exponentialRampToValueAtTime(0.16, now + 0.65);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 2.1);

    boomOsc.connect(boomGain);
    boomGain.connect(dest);
    boomOsc.start(now);
    boomOsc.stop(now + 2.15);

    // 2. Warm harmonic impact punch
    const punchOsc = this.trackNode(ctx.createOscillator());
    const punchGain = this.trackNode(ctx.createGain());
    punchOsc.type = 'triangle';
    punchOsc.frequency.setValueAtTime(210, now);
    punchOsc.frequency.exponentialRampToValueAtTime(54, now + 0.35);
    punchGain.gain.setValueAtTime(0.35, now);
    punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    punchOsc.connect(punchGain);
    punchGain.connect(dest);
    punchOsc.start(now);
    punchOsc.stop(now + 0.52);

    // 3. Shockwave filtered noise burst & crystalline tail
    if (this.noiseBuffer) {
      const burstNoise = this.trackNode(ctx.createBufferSource());
      burstNoise.buffer = this.noiseBuffer;

      const burstFilter = this.trackNode(ctx.createBiquadFilter());
      burstFilter.type = 'lowpass';
      burstFilter.Q.setValueAtTime(1.1, now);
      burstFilter.frequency.setValueAtTime(5200, now);
      burstFilter.frequency.exponentialRampToValueAtTime(160, now + 1.75);

      const burstGain = this.trackNode(ctx.createGain());
      burstGain.gain.setValueAtTime(0.42, now);
      burstGain.gain.exponentialRampToValueAtTime(0.08, now + 0.55);
      burstGain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);

      burstNoise.connect(burstFilter);
      burstFilter.connect(burstGain);
      burstGain.connect(dest);
      burstNoise.start(now);
      burstNoise.stop(now + 1.95);
    }

    // 4. Grand Crystalline Prism Chord (Cmaj9 cosmic swell)
    const chordNotes = [261.63, 392.0, 493.88, 587.33, 659.25, 987.77];
    chordNotes.forEach((freq, idx) => {
      const osc = this.trackNode(ctx.createOscillator());
      const osc2 = this.trackNode(ctx.createOscillator());
      const gain = this.trackNode(ctx.createGain());

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.03);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 1.0025, now + 0.03);

      const peak = idx < 2 ? 0.095 : 0.065;
      gain.gain.setValueAtTime(0.001, now + 0.02);
      gain.gain.linearRampToValueAtTime(peak, now + 0.14 + idx * 0.025);
      gain.gain.exponentialRampToValueAtTime(0.022, now + 1.8);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 4.4);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(dest);
      osc.start(now + 0.02);
      osc2.start(now + 0.02);
      osc.stop(now + 4.5);
      osc2.stop(now + 4.5);
    });

    // 5. Sparkle prism crystal bell chimes staggered across the reveal
    const sparkleNotes = [1046.5, 1318.51, 1567.98, 1975.53, 2349.32, 2637.02];
    sparkleNotes.forEach((freq, idx) => {
      const startAt = now + 0.12 + idx * 0.095;
      const bell = this.trackNode(ctx.createOscillator());
      const overtone = this.trackNode(ctx.createOscillator());
      const bellGain = this.trackNode(ctx.createGain());

      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq, startAt);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2.0, startAt);

      bellGain.gain.setValueAtTime(0.001, startAt);
      bellGain.gain.linearRampToValueAtTime(0.06, startAt + 0.015);
      bellGain.gain.exponentialRampToValueAtTime(0.001, startAt + 1.65);

      const overGain = this.trackNode(ctx.createGain());
      overGain.gain.setValueAtTime(0.22, startAt);

      bell.connect(bellGain);
      overtone.connect(overGain);
      overGain.connect(bellGain);
      bellGain.connect(dest);

      bell.start(startAt);
      overtone.start(startAt);
      bell.stop(startAt + 1.7);
      overtone.stop(startAt + 1.7);
    });
  }

  public stopAll(): void {
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers = [];
    this.activeNodes.forEach((node) => {
      try {
        node.stop?.();
      } catch {
        // Already stopped
      }
      try {
        node.disconnect?.();
      } catch {
        // Already disconnected
      }
    });
    this.activeNodes = [];
  }

  public dispose(): void {
    this.stopAll();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.compressor = null;
      this.noiseBuffer = null;
    }
  }
}

export const countdownFinaleAudio = new CountdownFinaleAudioEngine();

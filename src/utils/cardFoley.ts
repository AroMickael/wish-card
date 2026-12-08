// Procedural Web Audio API foley synthesizer for physical cardstock sound effects.
// Generates subtle papery swishes, riffle cascades, and muted cardstock taps with zero external audio files.

class CardFoleyEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.7;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const duration = 1.2;
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Softened pink-leaning noise for warm, papery texture rather than harsh static
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.1848) * 0.18));
    }
    return buffer;
  }

  private triggerNoiseBurst(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    startFreq: number,
    endFreq: number,
    q: number,
    peakGain: number,
    filterType: BiquadFilterType = 'bandpass'
  ) {
    if (!this.noiseBuffer || !this.masterGain) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    // Start at a random offset in the noise buffer so consecutive cards sound organic
    const maxOffset = Math.max(0, this.noiseBuffer.duration - duration - 0.05);
    const offset = Math.random() * maxOffset;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, startTime);
    filter.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== startFreq) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(40, endFreq),
        startTime + duration
      );
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.014, duration * 0.28));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(startTime, offset, duration + 0.02);
    src.stop(startTime + duration + 0.02);
  }

  private triggerSoftThud(
    ctx: AudioContext,
    startTime: number,
    startHz: number,
    endHz: number,
    duration: number,
    peakGain: number
  ) {
    if (!this.masterGain) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endHz), startTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.7,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /** Subtle papery turn & crisp cardstock settle for flipping a single card */
  public playFlip() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    // Soft air swish across the turn
    this.triggerNoiseBurst(ctx, t, 0.16, 850, 2300, 1.4, 0.11);
    // Crisp micro cardstock edge settle
    this.triggerNoiseBurst(ctx, t + 0.085, 0.032, 2600, 1400, 2.2, 0.06, 'highpass');
    this.triggerSoftThud(ctx, t + 0.085, 125, 62, 0.048, 0.045);
  }

  /** Smooth sliding whisper & soft arrival tap when bringing a card to close-up */
  public playSwap() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    // Outgoing recede brush
    this.triggerNoiseBurst(ctx, t, 0.14, 1500, 750, 1.3, 0.075);
    // Incoming glide forward
    this.triggerNoiseBurst(ctx, t + 0.09, 0.21, 700, 1950, 1.2, 0.095);
    // Soft foreground arrival
    this.triggerSoftThud(ctx, t + 0.22, 108, 56, 0.055, 0.045);
  }

  /** Rapid fanned riffle burst when scattering the neatly stacked deck into disorder */
  public playScatter() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    // Broad airy whoosh
    this.triggerNoiseBurst(ctx, t, 0.28, 550, 1850, 0.9, 0.085);

    // 8 crisp staggered card-fan flicks
    const flickOffsets = [0, 0.022, 0.045, 0.07, 0.098, 0.13, 0.166, 0.205];
    flickOffsets.forEach((offset, idx) => {
      const freq = 1650 + idx * 170 + (Math.random() * 180 - 90);
      const gain = 0.095 - idx * 0.007;
      this.triggerNoiseBurst(ctx, t + offset, 0.036, freq, freq * 0.72, 2.0, gain);
    });
  }

  /** Soft descending cascade & neat deck settle thud when gathering cards back into a pile */
  public playGather() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const tapOffsets = [0, 0.03, 0.062, 0.096, 0.132, 0.172];
    tapOffsets.forEach((offset, idx) => {
      const freq = 2150 - idx * 180;
      const gain = 0.035 + idx * 0.006;
      this.triggerNoiseBurst(ctx, t + offset, 0.032, freq, freq * 0.75, 1.8, gain);
    });

    // Neat stacked deck final settle
    this.triggerNoiseBurst(ctx, t + 0.21, 0.055, 1150, 620, 1.5, 0.075);
    this.triggerSoftThud(ctx, t + 0.21, 96, 48, 0.075, 0.07);
  }

  /** Soft dry cardstock lift when grabbing a scattered card off the table */
  public playPickup() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    this.triggerNoiseBurst(ctx, t, 0.055, 1300, 2100, 1.5, 0.045);
  }

  /** Gentle papery glide and settle tap when releasing a card onto the table */
  public playSlideSettle(speedRatio = 0.35) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const clamped = Math.max(0.1, Math.min(1, speedRatio));
    const t = ctx.currentTime;
    const duration = 0.07 + clamped * 0.14;
    const peakGain = 0.025 + clamped * 0.05;

    this.triggerNoiseBurst(ctx, t, duration, 1550, 720, 1.35, peakGain);
    this.triggerSoftThud(ctx, t + duration * 0.45, 102, 54, 0.045, 0.022 + clamped * 0.02);
  }

  /** Cozy, velvety crystallization: warm celesta Major-9th bloom + soft ASMR frost crackle */
  public playCrystallize() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;

    // Warm low-pass cushion so nothing sounds harsh or piercing
    const warmBus = ctx.createBiquadFilter();
    warmBus.type = 'lowpass';
    warmBus.frequency.setValueAtTime(1400, t);
    warmBus.frequency.exponentialRampToValueAtTime(2500, t + 0.18);
    warmBus.frequency.exponentialRampToValueAtTime(1150, t + 0.85);
    warmBus.Q.setValueAtTime(0.65, t);
    warmBus.connect(this.masterGain);

    // 1. Soft velvety undertone (F3 + C4) cradling the card freeze
    const padNotes = [174.61, 261.63];
    padNotes.forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.022, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);

      osc.connect(gain);
      gain.connect(warmBus);
      osc.start(t);
      osc.stop(t + 0.75);
    });

    // 2. Cozy felt-hammer celesta notes (Fmaj9: F4, A4, C5, E5, G5) blooming like frost facets
    const celestaNotes = [
      { freq: 349.23, delay: 0.01, vol: 0.032 },
      { freq: 440.0, delay: 0.065, vol: 0.030 },
      { freq: 523.25, delay: 0.125, vol: 0.028 },
      { freq: 659.25, delay: 0.195, vol: 0.024 },
      { freq: 783.99, delay: 0.275, vol: 0.020 },
    ];

    celestaNotes.forEach(({ freq, delay, vol }) => {
      const start = t + delay;

      // Fundamental warm body
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      // Gentle bell overtone (2x) that fades early for cozy celesta warmth
      const overtone = ctx.createOscillator();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, start);

      const gMain = ctx.createGain();
      gMain.gain.setValueAtTime(0.0001, start);
      gMain.gain.linearRampToValueAtTime(vol, start + 0.024);
      gMain.gain.exponentialRampToValueAtTime(0.0001, start + 0.62);

      const gOver = ctx.createGain();
      gOver.gain.setValueAtTime(0.0001, start);
      gOver.gain.linearRampToValueAtTime(vol * 0.22, start + 0.014);
      gOver.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);

      osc.connect(gMain);
      overtone.connect(gOver);
      gMain.connect(warmBus);
      gOver.connect(warmBus);

      osc.start(start);
      osc.stop(start + 0.65);
      overtone.start(start);
      overtone.stop(start + 0.20);
    });

    // 3. Delicate ASMR frost-crystal micro-crackles (like soft snow/sugar-glass forming)
    const crackleOffsets = [0.03, 0.07, 0.115, 0.155, 0.205, 0.25, 0.30, 0.355, 0.41];
    crackleOffsets.forEach((offset, idx) => {
      const freq = 1450 + (idx % 4) * 320 + Math.random() * 140;
      const gain = 0.026 - idx * 0.0018;
      this.triggerNoiseBurst(ctx, t + offset, 0.022, freq, freq * 0.82, 4.2, gain);
    });
  }

  /** Cozy micro-chime when the cursor sweeps across individual crystal facets */
  public playCrystalFacetChime(facetIndex: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    const scale = [698.46, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const freq = scale[Math.abs(facetIndex) % scale.length];

    const warmBus = ctx.createBiquadFilter();
    warmBus.type = 'lowpass';
    warmBus.frequency.setValueAtTime(1900, t);
    warmBus.connect(this.masterGain);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.011, t + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);

    osc.connect(gain);
    gain.connect(warmBus);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  /** Soft warm thaw when unfreezing a crystallized card */
  public playUncrystallize() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const t = ctx.currentTime;
    const warmBus = ctx.createBiquadFilter();
    warmBus.type = 'lowpass';
    warmBus.frequency.setValueAtTime(1600, t);
    warmBus.frequency.exponentialRampToValueAtTime(650, t + 0.32);
    warmBus.connect(this.masterGain);

    // Gentle descending felt notes (E5 -> C5 -> A4)
    const thawNotes = [
      { freq: 659.25, delay: 0, vol: 0.02 },
      { freq: 523.25, delay: 0.055, vol: 0.022 },
      { freq: 440.0, delay: 0.115, vol: 0.018 },
    ];
    thawNotes.forEach(({ freq, delay, vol }) => {
      const start = t + delay;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);

      osc.connect(gain);
      gain.connect(warmBus);
      osc.start(start);
      osc.stop(start + 0.30);
    });

    this.triggerNoiseBurst(ctx, t, 0.16, 1300, 620, 1.3, 0.042);
  }
}

export const cardFoley = new CardFoleyEngine();

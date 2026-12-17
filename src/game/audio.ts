import { RelicRarity } from './catalog';

export class LunarAudioSynth {
  private ctx: AudioContext | null = null;
  private muted = false;
  private scrubGain: GainNode | null = null;
  private scrubFilter: BiquadFilterNode | null = null;
  private scrubActive = false;
  private lastPopTime = 0;

  // Procedural Cosmic Lo-Fi BGM state
  private bgmTimer: number | null = null;
  private bgmMode: 'off' | 'title' | 'playing' = 'off';
  private bgmStep = 0;
  private bgmMasterGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.bgmMasterGain) {
      this.bgmMasterGain = this.ctx.createGain();
      this.bgmMasterGain.gain.value = 0.22;
      this.bgmMasterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopScrubLoop();
      this.stopBgmLoop();
    } else if (this.bgmMode !== 'off') {
      this.startBgmLoop();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    this.ensureContext();
    if (!this.muted && this.bgmMode !== 'off' && this.bgmTimer === null) {
      this.startBgmLoop();
    }
  }

  /**
   * Procedural Dreamy Lunar Pentatonic BGM (Celesta chimes + warm floating pad + gentle pulse)
   */
  public setBgmMode(mode: 'off' | 'title' | 'playing'): void {
    this.bgmMode = mode;
    if (mode === 'off' || this.muted) {
      this.stopBgmLoop();
      return;
    }
    if (this.ctx && this.ctx.state === 'running' && this.bgmTimer === null) {
      this.startBgmLoop();
    }
  }

  private startBgmLoop(): void {
    if (this.bgmTimer !== null || this.muted || this.bgmMode === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Gentle D-major / B-minor dreamy space pentatonic phrases
    const melodyHz = [
      587.33, 0, 659.25, 739.99, 880.0, 0, 739.99, 659.25,
      587.33, 493.88, 0, 587.33, 659.25, 0, 440.0, 0,
      587.33, 0, 739.99, 880.0, 987.77, 0, 880.0, 739.99,
      659.25, 587.33, 493.88, 0, 440.0, 0, 587.33, 0,
    ];
    const chordRoots = [146.83, 123.47, 164.81, 110.0]; // D3, B2, E3, A2
    const chordFifths = [220.0, 185.0, 246.94, 164.81];

    const stepTick = () => {
      if (this.muted || this.bgmMode === 'off' || !this.ctx || !this.bgmMasterGain) {
        this.stopBgmLoop();
        return;
      }
      if (this.ctx.state !== 'running') return;

      const now = this.ctx.currentTime;
      const step = this.bgmStep % melodyHz.length;
      const isPlaying = this.bgmMode === 'playing';
      const volScale = isPlaying ? 1.0 : 0.62;

      // 1. Warm floating cosmic pad every 8 steps
      if (step % 8 === 0) {
        const chordIdx = Math.floor(step / 8) % chordRoots.length;
        const freqs = [chordRoots[chordIdx], chordFifths[chordIdx]];
        freqs.forEach((f) => {
          if (!this.ctx || !this.bgmMasterGain) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.11 * volScale, now + 0.55);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 3.1);
          osc.connect(gain);
          gain.connect(this.bgmMasterGain);
          osc.start(now);
          osc.stop(now + 3.15);
        });
      }

      // 2. Crisp celesta / music-box lunar melody note
      const note = melodyHz[step];
      if (note > 0) {
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now);
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(note * 2, now);

        const overtoneGain = this.ctx.createGain();
        overtoneGain.gain.value = 0.14;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.11 * volScale, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(this.bgmMasterGain);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + 0.68);
        overtone.stop(now + 0.68);
      }

      // 3. Soft low-G bouncy bass pulse during active gameplay
      if (isPlaying && step % 2 === 0) {
        const chordIdx = Math.floor(step / 8) % chordRoots.length;
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'sine';
        const bassFreq = step % 4 === 0 ? chordRoots[chordIdx] * 0.5 : chordFifths[chordIdx] * 0.5;
        bassOsc.frequency.setValueAtTime(bassFreq, now);
        bassGain.gain.setValueAtTime(0.001, now);
        bassGain.gain.linearRampToValueAtTime(0.16, now + 0.02);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        bassOsc.connect(bassGain);
        bassGain.connect(this.bgmMasterGain);
        bassOsc.start(now);
        bassOsc.stop(now + 0.3);
      }

      this.bgmStep += 1;
    };

    stepTick();
    this.bgmTimer = window.setInterval(stepTick, 390);
  }

  private stopBgmLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public updateScrubLoop(active: boolean, intensity = 1, sonic = false): void {
    if (!active || this.muted) {
      this.stopScrubLoop();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.scrubActive) {
      const bufferSize = ctx.sampleRate * 1;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.45;
      }

      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = sonic ? 2200 : 1250;
      filter.Q.value = sonic ? 2.4 : 1.5;

      const gain = ctx.createGain();
      gain.gain.value = 0.001;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.scrubFilter = filter;
      this.scrubGain = gain;
      this.scrubActive = true;
      (gain as unknown as { _src?: AudioBufferSourceNode })._src = source;
    }

    if (this.scrubGain && this.scrubFilter) {
      const now = ctx.currentTime;
      const targetGain = Math.min(0.075, 0.022 + intensity * 0.036);
      this.scrubGain.gain.setTargetAtTime(targetGain, now, 0.04);
      const wobble = Math.sin(now * (sonic ? 48 : 22)) * (sonic ? 380 : 220);
      this.scrubFilter.frequency.setTargetAtTime((sonic ? 2100 : 1200) + wobble, now, 0.03);
    }
  }

  public stopScrubLoop(): void {
    if (!this.scrubActive) return;
    const gain = this.scrubGain;
    this.scrubActive = false;
    this.scrubGain = null;
    this.scrubFilter = null;
    if (gain && this.ctx) {
      try {
        gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.03);
        const src = (gain as unknown as { _src?: AudioBufferSourceNode })._src;
        if (src) {
          window.setTimeout(() => {
            try {
              src.stop();
              src.disconnect();
            } catch {
              // ignore
            }
          }, 90);
        }
      } catch {
        // ignore
      }
    }
  }

  public playBubblePop(combo = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - this.lastPopTime < 0.065) return;
    this.lastPopTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pitchJitter = 0.92 + Math.random() * 0.16;
    const baseFreq = (420 + Math.min(combo, 30) * 14) * pitchJitter;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.65, now + 0.07);

    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  public playSkill(kind: 'foamWave' | 'sonicPulse' | 'lowGDash' | 'starlightBeam'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (kind === 'foamWave') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.25);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    } else if (kind === 'sonicPulse') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(1280, now + 0.22);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    } else if (kind === 'lowGDash') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.14);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.4);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  public playTelegraph(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.linearRampToValueAtTime(620, now + 0.26);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playDamage(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.22);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playRelicDiscovery(rarity: RelicRarity = '普通'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes =
      rarity === '传说'
        ? [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98]
        : rarity === '稀有'
        ? [587.33, 739.99, 880.0, 1174.66, 1479.98]
        : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = rarity === '传说' || rarity === '稀有' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(rarity === '传说' ? 0.11 : 0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  public playTreasureOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [587.33, 880, 1174.66];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.07;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.28);
    });
  }

  public playEntityPop(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.14);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playVictoryFanfare(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.1;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  }

  public dispose(): void {
    this.stopBgmLoop();
    this.stopScrubLoop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.bgmMasterGain = null;
    }
  }
}

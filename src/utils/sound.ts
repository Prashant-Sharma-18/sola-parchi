class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.08, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private vibrate(pattern: number | number[]) {
    if (!this.enabled || typeof navigator === 'undefined') return;
    if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // ignore
      }
    }
  }

  playPick() {
    this.tone(420, 0.08, 'triangle', 0.1);
    this.tone(640, 0.09, 'sine', 0.07, 0.04);
    this.vibrate(15);
  }

  playTickUrgent() {
    this.tone(880, 0.05, 'sine', 0.05);
  }

  playFlip() {
    this.tone(310, 0.09, 'triangle', 0.06);
    this.tone(520, 0.08, 'sine', 0.05, 0.05);
  }

  playWin() {
    this.tone(523.25, 0.14, 'triangle', 0.09, 0);
    this.tone(659.25, 0.14, 'triangle', 0.09, 0.09);
    this.tone(783.99, 0.24, 'triangle', 0.1, 0.18);
    this.vibrate([25, 40, 45]);
  }

  playElim() {
    this.tone(240, 0.18, 'sawtooth', 0.05, 0);
    this.tone(175, 0.26, 'sawtooth', 0.05, 0.12);
    this.vibrate([60, 30, 60]);
  }

  playGameOver() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.tone(f, 0.22, 'triangle', 0.09, idx * 0.1);
    });
  }

  playReact() {
    this.tone(740, 0.06, 'sine', 0.04);
  }
}

export const sound = new SoundEngine();

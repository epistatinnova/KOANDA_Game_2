class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio failures cleanly
    }
  }

  public playStep(progressRatio: number): void {
    const base = 320 + Math.min(1, Math.max(0, progressRatio)) * 240;
    this.playTone(base, 0.055, 'sine', 0.05);
  }

  public playCheckpoint(): void {
    this.playTone(587.33, 0.1, 'triangle', 0.08, 0);
    this.playTone(880, 0.14, 'triangle', 0.07, 0.045);
  }

  public playUndo(): void {
    this.playTone(290, 0.06, 'sine', 0.045);
  }

  public playError(): void {
    this.playTone(165, 0.11, 'triangle', 0.06);
  }

  public playHint(): void {
    this.playTone(659.25, 0.11, 'sine', 0.06, 0);
    this.playTone(987.77, 0.15, 'sine', 0.05, 0.06);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 0.22, 'triangle', 0.09, idx * 0.075);
    });
  }
}

export const soundFx = new SoundEngine();

export function triggerHaptic(enabled: boolean, pattern: number | number[] = 12): void {
  if (!enabled || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Unsupported on desktop/iOS
  }
}

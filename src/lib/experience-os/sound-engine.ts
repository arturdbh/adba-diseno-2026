/* ============================================================
   OPTIONAL GENERATIVE STUDIO AUDIO (Capa 1: Audio opcional)
   Subtle obsidian ambient pad & crystalline micro-click feedback
   using native Web Audio API (zero external audio asset load).
   ============================================================ */

class StudioSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscA: OscillatorNode | null = null;
  private oscB: OscillatorNode | null = null;
  private enabled = false;

  isEnabled(): boolean {
    return this.enabled;
  }

  toggle(): boolean {
    if (this.enabled) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  start(): void {
    if (typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }

      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(
        0.028,
        this.ctx.currentTime + 1.2
      );

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(340, this.ctx.currentTime);

      const osc1 = this.ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(110, this.ctx.currentTime); // A2 deep studio drone

      const osc2 = this.ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(164.81, this.ctx.currentTime); // E3 harmonic fifth

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(master);
      master.connect(this.ctx.destination);

      osc1.start();
      osc2.start();

      this.masterGain = master;
      this.oscA = osc1;
      this.oscB = osc2;
      this.enabled = true;
    } catch {
      this.enabled = false;
    }
  }

  stop(): void {
    if (!this.ctx || !this.masterGain) {
      this.enabled = false;
      return;
    }
    try {
      const now = this.ctx.currentTime;
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      const oscA = this.oscA;
      const oscB = this.oscB;
      setTimeout(() => {
        try {
          oscA?.stop();
          oscB?.stop();
        } catch {
          // already stopped
        }
      }, 400);
    } catch {
      // ignore
    }
    this.oscA = null;
    this.oscB = null;
    this.masterGain = null;
    this.enabled = false;
  }

  playTone(freq = 520, duration = 0.09): void {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + duration);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.03, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore
    }
  }
}

export const soundEngine = new StudioSoundEngine();

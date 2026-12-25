/**
 * Pure Web Audio API procedural soundscape for Santa Bruma.
 * Zero external audio files — works 100% offline inside Electrobun CSP.
 */

// Peak gain with the "Chuva e porto" slider at 100%. It's a bed under the
// voices, so it stays far below them.
const rainLevel = 0.035;
const hornLevel = 0.022;

class Soundscape {
  private ctx: AudioContext | null = null;
  private rainNode: AudioNode | null = null;
  private rainGain: GainNode | null = null;
  private hornTimer: number | null = null;
  ambientOn = false;
  sfxOn = true;
  sfxVol = 0.7;
  rainVol = 0.5;

  setVolumes(sfxVol: number, rainVol: number) {
    this.sfxVol = Math.max(0, Math.min(1, sfxVol));
    this.rainVol = Math.max(0, Math.min(1, rainVol));
    this.sfxOn = this.sfxVol > 0.01;
    if (this.rainGain) {
      try {
        this.rainGain.gain.value = rainLevel * this.rainVol;
      } catch {}
    }
  }

  private ensureCtx(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    if (!this.ctx) {
      try {
        this.ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleAmbient(): boolean {
    if (this.ambientOn) {
      this.stopAmbient();
      return false;
    }
    const ctx = this.ensureCtx();
    if (!ctx) return false;
    try {
      // Filtered pink-ish rain noise loop (3 seconds buffer)
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.95 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2 + w * 0.015) * 0.35;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 920;
      filter.Q.value = 0.65;

      const gain = ctx.createGain();
      gain.gain.value = rainLevel * this.rainVol;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      this.rainNode = src;
      this.rainGain = gain;
      this.ambientOn = true;

      // Occasional distant harbor ferry foghorn every ~28s
      this.hornTimer = window.setInterval(() => {
        if (this.ambientOn) this.playFoghorn();
      }, 28_000);
      return true;
    } catch {
      return false;
    }
  }

  stopAmbient() {
    this.ambientOn = false;
    try {
      if (this.rainNode && "stop" in this.rainNode) {
        (this.rainNode as AudioBufferSourceNode).stop();
      }
      this.rainGain?.disconnect();
    } catch {}
    this.rainNode = null;
    this.rainGain = null;
    if (this.hornTimer !== null) {
      clearInterval(this.hornTimer);
      this.hornTimer = null;
    }
  }

  playFoghorn() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "sawtooth";
      osc2.type = "triangle";
      osc.frequency.setValueAtTime(118, now);
      osc2.frequency.setValueAtTime(177, now);
      filter.type = "lowpass";
      filter.frequency.value = 260;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, hornLevel * this.rainVol), now + 0.7);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 3.5);
      osc2.stop(now + 3.5);
    } catch {}
  }

  playTone(freq: number, duration = 0.14, type: OscillatorType = "sine", vol = 0.05) {
    if (!this.sfxOn || this.sfxVol <= 0.01) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(Math.max(0.0002, vol * this.sfxVol), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {}
  }

  playDiceRoll(success: boolean) {
    if (!this.sfxOn) return;
    // Quick wooden clatter clicks + outcome chord
    [0, 55, 110, 175].forEach((ms, i) => {
      setTimeout(() => this.playTone(260 + i * 70, 0.045, "triangle", 0.035), ms);
    });
    setTimeout(() => {
      if (success) {
        this.playTone(440, 0.22, "triangle", 0.045);
        setTimeout(() => this.playTone(554, 0.28, "triangle", 0.045), 90);
      } else {
        this.playTone(220, 0.25, "sawtooth", 0.035);
        setTimeout(() => this.playTone(185, 0.35, "sawtooth", 0.035), 110);
      }
    }, 280);
  }

  playBreach() {
    this.playTone(520, 0.08, "square", 0.025);
    setTimeout(() => this.playTone(780, 0.14, "square", 0.025), 85);
  }

  playAlert() {
    this.playTone(165, 0.22, "sawtooth", 0.045);
    setTimeout(() => this.playTone(145, 0.3, "sawtooth", 0.045), 210);
  }

  playMessageChime() {
    if (!this.sfxOn) return;
    this.playTone(587, 0.085, "triangle", 0.032);
    setTimeout(() => this.playTone(880, 0.15, "sine", 0.03), 75);
  }

  playEmailChime() {
    if (!this.sfxOn) return;
    this.playTone(523, 0.07, "triangle", 0.028);
    setTimeout(() => this.playTone(659, 0.075, "triangle", 0.028), 70);
    setTimeout(() => this.playTone(784, 0.16, "triangle", 0.028), 145);
  }

  playRadioPing() {
    if (!this.sfxOn) return;
    this.playTone(1046, 0.055, "sine", 0.025);
    setTimeout(() => this.playTone(784, 0.095, "triangle", 0.022), 65);
  }

  playSubtleReceive() {
    if (!this.sfxOn) return;
    this.playTone(660, 0.055, "sine", 0.02);
  }

  playNotification(notif: { kind: string; channel?: string; urgent?: boolean }) {
    if (notif.urgent || notif.kind === "alert") {
      this.playAlert();
    } else if (notif.channel === "farol" || notif.channel === "cais") {
      this.playRadioPing();
    } else if (notif.kind === "email" || notif.channel === "email") {
      this.playEmailChime();
    } else {
      this.playMessageChime();
    }
  }
}

export const sound = new Soundscape();

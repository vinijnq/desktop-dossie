import { audioManifest } from "../case/audio_manifest.ts";

export type VoiceSnapshot = Readonly<{
  activeId: string | null;
  label: string;
  playing: boolean;
  muted: boolean;
  volume: number;
  autoPlay: boolean;
  currentTime: number;
  duration: number;
  espectroPlaying: boolean;
  queueIndex: number;
  queueLength: number;
}>;

type QueueItem = {
  id: string;
  label: string;
};

class VoiceEngine {
  private audio: HTMLAudioElement | null = null;
  private subscribers = new Set<() => void>();
  private activeId: string | null = null;
  private label = "";
  private playing = false;
  private muted = false;
  private volume = 0.85;
  private autoPlay = true;
  private currentTime = 0;
  private duration = 0;
  private queue: QueueItem[] = [];
  private queueIndex = -1;
  private queueTimer: ReturnType<typeof setTimeout> | null = null;
  private playToken = 0;
  private clipObjectUrls = new Map<string, string>();
  private clipObjectUrlPromises = new Map<string, Promise<string | null>>();

  // Web Audio notch-filter deck for Espectro 140Hz ferry-horn puzzle
  private espectroCtx: AudioContext | null = null;
  private espectroAudioEl: HTMLAudioElement | null = null;
  private espectroMediaSource: MediaElementAudioSourceNode | null = null;
  private espectroFilter: BiquadFilterNode | null = null;
  private espectroHornOsc: OscillatorNode | null = null;
  private espectroHornGain: GainNode | null = null;
  private espectroMaster: GainNode | null = null;
  private espectroPlaying = false;
  private espectroFreq = 80;
  private espectroPlayToken = 0;

  private snapshotCache: VoiceSnapshot | null = null;

  private clearQueueTimer() {
    if (this.queueTimer !== null) {
      clearTimeout(this.queueTimer);
      this.queueTimer = null;
    }
  }

  getSnapshot = (): VoiceSnapshot => {
    if (!this.snapshotCache) {
      this.snapshotCache = {
        activeId: this.activeId,
        label: this.label,
        playing: this.playing,
        muted: this.muted,
        volume: this.volume,
        autoPlay: this.autoPlay,
        currentTime: this.currentTime,
        duration: this.duration,
        espectroPlaying: this.espectroPlaying,
        queueIndex: this.queueIndex,
        queueLength: this.queue.length,
      };
    }
    return this.snapshotCache;
  };

  subscribe = (listener: () => void): (() => void) => {
    this.subscribers.add(listener);
    return () => {
      this.subscribers.delete(listener);
    };
  };

  private emit() {
    this.snapshotCache = null;
    for (const listener of this.subscribers) listener();
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === "undefined" || typeof Audio === "undefined") return null;
    if (!this.audio) {
      const el = new Audio();
      el.preload = "auto";
      el.addEventListener("timeupdate", () => {
        this.currentTime = el.currentTime || 0;
        if (Number.isFinite(el.duration) && el.duration > 0) this.duration = el.duration;
        this.emit();
      });
      el.addEventListener("loadedmetadata", () => {
        if (Number.isFinite(el.duration) && el.duration > 0) this.duration = el.duration;
        this.emit();
      });
      el.addEventListener("playing", () => {
        this.playing = true;
        this.emit();
      });
      el.addEventListener("pause", () => {
        this.playing = false;
        this.emit();
      });
      el.addEventListener("ended", () => {
        this.playing = false;
        this.currentTime = this.duration;
        if (this.queue.length > 0 && this.queueIndex + 1 < this.queue.length) {
          this.clearQueueTimer();
          const token = this.playToken;
          this.queueIndex += 1;
          const next = this.queue[this.queueIndex];
          this.queueTimer = setTimeout(() => {
            this.queueTimer = null;
            if (token !== this.playToken || this.muted) return;
            void this.startSingle(next.id, next.label, true);
          }, 260);
          this.emit();
          return;
        }
        this.queue = [];
        this.queueIndex = -1;
        this.emit();
      });
      el.addEventListener("error", () => {
        this.playing = false;
        this.emit();
      });
      this.audio = el;
    }
    this.audio.volume = this.muted ? 0 : Math.max(0, Math.min(1, this.volume));
    return this.audio;
  }

  syncSettings(voiceVol: number, autoPlayVoice: boolean) {
    const safeVol = Math.max(0, Math.min(1, Number.isFinite(voiceVol) ? voiceVol : 0.85));
    const changed = safeVol !== this.volume || autoPlayVoice !== this.autoPlay;
    this.volume = safeVol;
    this.autoPlay = Boolean(autoPlayVoice);
    if (this.audio) this.audio.volume = this.muted ? 0 : this.volume;
    if (this.espectroMaster) this.espectroMaster.gain.value = this.muted ? 0 : this.volume * 0.72;
    if (changed) this.emit();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.audio) this.audio.volume = this.muted ? 0 : this.volume;
    if (this.espectroMaster) this.espectroMaster.gain.value = this.muted ? 0 : this.volume * 0.72;
    if (this.muted) this.stop();
    else this.emit();
  }

  hasClip(id?: string | null): boolean {
    if (!id) return false;
    return Boolean(audioManifest[id]);
  }

  getDuration(id?: string | null): number {
    if (!id) return 0;
    return audioManifest[id]?.durationSec ?? 0;
  }

  // Electrobun's views:// handlers cannot stream MP3 reliably to media elements
  // (WebKitGTK rejects them as unsupported). Blob playback stays offline but uses
  // the webview's memory-backed media path instead.
  private playbackObjectUrl(file: string): Promise<string | null> {
    const cached = this.clipObjectUrls.get(file);
    if (cached) return Promise.resolve(cached);
    const pending = this.clipObjectUrlPromises.get(file);
    if (pending) return pending;
    if (
      typeof window === "undefined" ||
      typeof fetch === "undefined" ||
      typeof Blob === "undefined" ||
      typeof URL === "undefined" ||
      typeof URL.createObjectURL !== "function"
    ) {
      return Promise.resolve(null);
    }

    const promise = (async () => {
      try {
        const response = await fetch(file);
        if (!response.ok) return null;
        const blob = await response.blob();
        const mimeType = file.toLowerCase().endsWith(".mp3") ? "audio/mpeg" : blob.type;
        const typedBlob =
          mimeType && blob.type !== mimeType ? new Blob([blob], { type: mimeType }) : blob;
        const objectUrl = URL.createObjectURL(typedBlob);
        this.clipObjectUrls.set(file, objectUrl);
        return objectUrl;
      } catch {
        return null;
      }
    })().finally(() => {
      this.clipObjectUrlPromises.delete(file);
    });
    this.clipObjectUrlPromises.set(file, promise);
    return promise;
  }

  /** Preloads a bundled clip through the offline asset protocol before a user presses play. */
  async prepareClip(id?: string | null): Promise<void> {
    if (!id) return;
    const entry = audioManifest[id];
    if (!entry) return;
    await this.playbackObjectUrl(entry.file);
  }

  private async startSingle(id: string, label: string, keepQueue = false): Promise<boolean> {
    const entry = audioManifest[id];
    if (!entry) return false;

    this.clearQueueTimer();
    const token = ++this.playToken;
    this.stopEspectro();
    if (!keepQueue) {
      this.queue = [];
      this.queueIndex = -1;
    }

    const el = this.ensureAudio();
    if (!el) return false;

    this.activeId = id;
    this.label = label;
    this.currentTime = 0;
    this.duration = entry.durationSec;
    this.playing = false;
    this.emit();

    if (token !== this.playToken) return false;

    try {
      const playbackUrl = (await this.playbackObjectUrl(entry.file)) ?? entry.file;
      if (token !== this.playToken) return false;
      const targetHref = new URL(playbackUrl, window.location.href).href;
      if (el.src !== targetHref) {
        el.src = playbackUrl;
      } else {
        el.currentTime = 0;
      }
      el.volume = this.muted ? 0 : this.volume;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        await playPromise.catch(() => {
          this.playing = false;
          this.emit();
        });
      }
      return true;
    } catch {
      this.playing = false;
      this.emit();
      return false;
    }
  }

  async playClip(id: string, label = "", opts?: { auto?: boolean }): Promise<boolean> {
    if (opts?.auto && (!this.autoPlay || this.muted || this.volume <= 0)) return false;
    if (this.muted) return false;
    const entry = audioManifest[id];
    if (!entry) return false;
    return this.startSingle(id, label || entry.speaker || id, false);
  }

  async playSequence(items: QueueItem[], opts?: { auto?: boolean }): Promise<boolean> {
    if (opts?.auto && (!this.autoPlay || this.muted || this.volume <= 0)) return false;
    if (this.muted || items.length === 0) return false;
    const playable = items.filter((item) => this.hasClip(item.id));
    if (playable.length === 0) return false;
    this.queue = playable;
    this.queueIndex = 0;
    return this.startSingle(playable[0].id, playable[0].label, true);
  }

  async toggleClip(id: string, label = ""): Promise<void> {
    if (this.activeId === id && this.playing) {
      this.pause();
      return;
    }
    if (this.activeId === id && this.audio && this.audio.src && !this.audio.ended) {
      this.resume();
      return;
    }
    await this.playClip(id, label);
  }

  pause() {
    this.clearQueueTimer();
    if (this.audio) this.audio.pause();
    this.playing = false;
    this.emit();
  }

  resume() {
    if (!this.audio || this.muted) return;
    this.audio.volume = this.volume;
    const p = this.audio.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }

  seek(timeSec: number) {
    if (!this.audio || !Number.isFinite(timeSec)) return;
    const clamped = Math.max(0, Math.min(this.duration || this.audio.duration || 0, timeSec));
    try {
      this.audio.currentTime = clamped;
      this.currentTime = clamped;
      this.emit();
    } catch {
      // Ignore seek before metadata loaded
    }
  }

  stop() {
    this.clearQueueTimer();
    this.playToken += 1;
    this.queue = [];
    this.queueIndex = -1;
    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.currentTime = 0;
      } catch {
        // Ignore
      }
    }
    this.stopEspectro();
    this.activeId = null;
    this.label = "";
    this.playing = false;
    this.currentTime = 0;
    this.duration = 0;
    this.emit();
  }

  /** Plays Lia's 21h22 raw tape through a Web Audio 140Hz ferry-horn + notch filter. */
  async playEspectroSample(freqHz: number, solved: boolean) {
    if (this.muted) return;
    this.stop();
    const espectroToken = ++this.espectroPlayToken;
    this.espectroFreq = freqHz;

    if (solved) {
      await this.playClip("tape_lia_2122_clean", "Sussurro Decodificado · Lia Vidal");
      return;
    }

    const entry = audioManifest["tape_lia_2122_raw"];
    if (!entry || typeof window === "undefined" || typeof Audio === "undefined") return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      await this.playClip("tape_lia_2122_raw", "Memo de Voz · Lia (21h22)");
      return;
    }

    try {
      const ctx = this.espectroCtx ?? new AudioCtx();
      this.espectroCtx = ctx;
      if (ctx.state === "suspended") {
        await ctx.resume();
        if (espectroToken !== this.espectroPlayToken) return;
      }

      const playbackUrl = (await this.playbackObjectUrl(entry.file)) ?? entry.file;
      if (espectroToken !== this.espectroPlayToken) return;
      const el = new Audio(playbackUrl);
      el.preload = "auto";

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : this.volume * 0.72;
      master.connect(ctx.destination);

      const source = ctx.createMediaElementSource(el);
      const filter = ctx.createBiquadFilter();
      filter.type = "notch";
      filter.frequency.value = Math.max(40, Math.min(400, freqHz));
      filter.Q.value = 5.0;

      // Simulated ferry horn drone at 140Hz attenuated when notch aligns with 140Hz
      const hornOsc = ctx.createOscillator();
      hornOsc.type = "sawtooth";
      hornOsc.frequency.value = 140;
      const hornLp = ctx.createBiquadFilter();
      hornLp.type = "lowpass";
      hornLp.frequency.value = 260;
      const hornGain = ctx.createGain();
      hornGain.gain.value = this.computeHornGain(freqHz);

      source.connect(filter);
      filter.connect(master);
      hornOsc.connect(hornLp);
      hornLp.connect(hornGain);
      hornGain.connect(master);

      this.espectroAudioEl = el;
      this.espectroMediaSource = source;
      this.espectroFilter = filter;
      this.espectroHornOsc = hornOsc;
      this.espectroHornGain = hornGain;
      this.espectroMaster = master;
      this.espectroPlaying = true;
      this.activeId = "tape_lia_2122_raw";
      this.label = `Filtro Espectro · ${freqHz}Hz`;
      this.emit();

      el.addEventListener("ended", () => {
        if (espectroToken !== this.espectroPlayToken) return;
        this.stopEspectro();
        this.emit();
      });
      hornOsc.start();
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        await playPromise.catch(() => {
          if (espectroToken !== this.espectroPlayToken) return;
          this.stopEspectro();
          this.emit();
        });
      }
    } catch {
      if (espectroToken !== this.espectroPlayToken) return;
      this.stopEspectro();
      await this.playClip("tape_lia_2122_raw", "Memo de Voz · Lia (21h22)");
    }
  }

  private computeHornGain(freqHz: number): number {
    const dist = Math.abs(freqHz - 140);
    return Math.min(0.18, 0.012 + (dist / 120) * 0.16);
  }

  updateEspectroFreq(freqHz: number) {
    this.espectroFreq = freqHz;
    if (this.espectroFilter) {
      this.espectroFilter.frequency.value = Math.max(40, Math.min(400, freqHz));
    }
    if (this.espectroHornGain) {
      this.espectroHornGain.gain.value = this.computeHornGain(freqHz);
    }
    if (this.espectroPlaying) {
      this.label = `Filtro Espectro · ${freqHz}Hz`;
      this.emit();
    }
  }

  stopEspectro() {
    this.espectroPlayToken += 1;
    if (this.espectroAudioEl) {
      try {
        this.espectroAudioEl.pause();
        this.espectroAudioEl.currentTime = 0;
        this.espectroAudioEl.src = "";
      } catch {
        // Ignore already stopped
      }
    }
    try {
      this.espectroMediaSource?.disconnect();
    } catch {
      // Ignore
    }
    try {
      this.espectroHornOsc?.stop();
    } catch {
      // Ignore already stopped
    }
    try {
      this.espectroFilter?.disconnect();
      this.espectroHornGain?.disconnect();
      this.espectroMaster?.disconnect();
    } catch {
      // Ignore
    }
    this.espectroAudioEl = null;
    this.espectroMediaSource = null;
    this.espectroHornOsc = null;
    this.espectroFilter = null;
    this.espectroHornGain = null;
    this.espectroMaster = null;
    if (this.espectroPlaying) {
      this.espectroPlaying = false;
      if (this.activeId === "tape_lia_2122_raw") {
        this.activeId = null;
        this.label = "";
      }
    }
  }
}

export const voiceEngine = new VoiceEngine();

export function formatDuration(sec: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

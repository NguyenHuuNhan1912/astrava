/**
 * Procedural ambient soundscape built with the Web Audio API.
 * No audio files are downloaded: a slow evolving drone and filtered noise are
 * synthesised on the fly. The AudioContext is only created after a user gesture.
 */
class AmbientSoundEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private nodes: AudioScheduledSourceNode[] = [];
  private running = false;

  get isRunning(): boolean {
    return this.running;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined" || !("AudioContext" in window)) {
      return null;
    }
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.context.destination);
    }
    return this.context;
  }

  private createNoiseBuffer(context: AudioContext): AudioBuffer {
    const length = context.sampleRate * 4;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      // Brownian noise: integrate white noise for a soft rumble.
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    return buffer;
  }

  async start(): Promise<boolean> {
    const context = this.ensureContext();
    if (!context || !this.master) return false;
    if (context.state === "suspended") await context.resume();
    if (this.running) return true;

    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    filter.Q.value = 0.7;
    filter.connect(this.master);

    const lfo = context.createOscillator();
    const lfoGain = context.createGain();
    lfo.frequency.value = 0.05;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(filter.frequency);

    const voices = [55, 82.41, 110.5, 164.8].map((frequency, index) => {
      const osc = context.createOscillator();
      osc.type = index % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = frequency;
      osc.detune.value = (index - 1.5) * 4;
      const gain = context.createGain();
      gain.gain.value = 0.11 / (index + 1);
      osc.connect(gain).connect(filter);
      return osc;
    });

    const noise = context.createBufferSource();
    noise.buffer = this.createNoiseBuffer(context);
    noise.loop = true;
    const noiseFilter = context.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 300;
    noiseFilter.Q.value = 0.4;
    const noiseGain = context.createGain();
    noiseGain.gain.value = 0.05;
    noise.connect(noiseFilter).connect(noiseGain).connect(this.master);

    this.nodes = [lfo, noise, ...voices];
    this.nodes.forEach((node) => node.start());

    const now = context.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.5, now + 2.5);
    this.running = true;
    return true;
  }

  stop(): void {
    const context = this.context;
    const master = this.master;
    if (!context || !master || !this.running) return;
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.8);
    const nodes = this.nodes;
    this.nodes = [];
    this.running = false;
    window.setTimeout(() => {
      nodes.forEach((node) => {
        node.stop();
        node.disconnect();
      });
    }, 900);
  }

  /** A short soft chime used for selections. */
  blip(): void {
    const context = this.context;
    if (!context || !this.master || !this.running) return;
    const now = context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(587, now + 0.35);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    osc.connect(gain).connect(context.destination);
    osc.start(now);
    osc.stop(now + 0.65);
  }
}

export const ambientSound = new AmbientSoundEngine();

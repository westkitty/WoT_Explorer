import { ObservatoryState } from '../state/WorldStateManager';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private harmonicOsc: OscillatorNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private isRunning = false;

  public applyState(state: Readonly<ObservatoryState>): void {
    if (!state.audioEnabled) {
      this.mute();
      return;
    }

    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.ambienceGain = this.ctx.createGain();
        this.musicGain.connect(this.masterGain);
        this.ambienceGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        this.startNodes();
      } catch {
        return;
      }
    }

    if (!this.ctx || !this.masterGain || !this.musicGain || !this.ambienceGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const atten = state.migraineMode ? 0.35 : 1.0;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(state.masterVolume * atten, now, 0.15);
    this.musicGain.gain.setTargetAtTime(state.musicVolume * 0.14, now, 0.15);
    this.ambienceGain.gain.setTargetAtTime(state.ambienceVolume * 0.08, now, 0.15);

    // Shift modal motif frequency by Age/Era
    if (this.droneOsc && this.harmonicOsc && this.noiseFilter) {
      let baseFreq = 110; // A2 Wheel drone
      let filterFreq = 450;
      if (state.eraId === 'age-of-legends') {
        baseFreq = 130.81; // C3 luminous
        filterFreq = 700;
      } else if (state.eraId === 'the-bore' || state.eraId === 'war-of-power' || state.eraId === 'the-breaking') {
        baseFreq = 92.5; // F#2 tension
        filterFreq = 320;
      } else if (state.viewMode === 'metaphysical') {
        baseFreq = 146.83; // D3 ethereal
        filterFreq = 900;
      }
      this.droneOsc.frequency.setTargetAtTime(baseFreq, now, 0.4);
      this.harmonicOsc.frequency.setTargetAtTime(baseFreq * 1.5, now, 0.4);
      this.noiseFilter.frequency.setTargetAtTime(filterFreq, now, 0.4);
    }
  }

  private startNodes(): void {
    if (!this.ctx || !this.musicGain || !this.ambienceGain || this.isRunning) return;
    this.isRunning = true;

    this.droneOsc = this.ctx.createOscillator();
    this.droneOsc.type = 'sine';
    this.droneOsc.frequency.value = 110;
    this.droneOsc.connect(this.musicGain);
    this.droneOsc.start();

    this.harmonicOsc = this.ctx.createOscillator();
    this.harmonicOsc.type = 'triangle';
    this.harmonicOsc.frequency.value = 165;
    const hGain = this.ctx.createGain();
    hGain.gain.value = 0.25;
    this.harmonicOsc.connect(hGain);
    hGain.connect(this.musicGain);
    this.harmonicOsc.start();

    // Filtered noise for wind / water / ambience
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseSource = this.ctx.createBufferSource();
    this.noiseSource.buffer = buffer;
    this.noiseSource.loop = true;
    this.noiseFilter = this.ctx.createBiquadFilter();
    this.noiseFilter.type = 'lowpass';
    this.noiseFilter.frequency.value = 480;
    this.noiseSource.connect(this.noiseFilter);
    this.noiseFilter.connect(this.ambienceGain);
    this.noiseSource.start();
  }

  private mute(): void {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
  }

  public dispose(): void {
    try {
      this.droneOsc?.stop();
      this.harmonicOsc?.stop();
      this.noiseSource?.stop();
      this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
    this.isRunning = false;
  }
}
